#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# ==============================================================================
# x3d_to_glb_merged12.py
# Unified X3D -> glTF 2.0 / 2.1 Binary (.glb) Converter
# Supports Viewpoint-to-Viewpoint animation, remote .x3d / .glb URL resolution,
# GLB Inline, PixelTexture, Fog, ParticleSystem, VolumeEmitter, H-Anim skinning,
# HAnimJoint rotation animations, KHR_audio_emitter spatial audio,
# geometry/material/texture USE instancing, morph targets, TextureTransform
# animation, and KHR_interactivity.
#
# merged12 = merged11 plus:
#   * recursive multi-level IMPORT <-> EXPORT chain resolution (whitespace-safe,
#     ProtoInstance-safe, prefers IMPORT aliases over local def_map)
#   * BooleanSequencer, BooleanFilter, BooleanToggle, and TimeTrigger compiled
#     to real KHR_interactivity DAG flows (no longer skipped)
#   * true cycleTime firing on every cycleInterval boundary via event/onTick
#     (including pure master-clock TimeSensors with no direct Anim_* track)
#   * proper autoplay gating for child TimeSensors controlled by parent scenes
#   * IMPORT/EXPORT, HAnimJoint rotation, and logic warning diagnostics
#   * comma-safe parse_mfbool() and empty-attribute transform guards
# ==============================================================================

import struct
import xml.etree.ElementTree as ET
import numpy as np
import json, os, urllib.request, urllib.parse, urllib.error, math, mimetypes, base64, re, gzip, copy, ssl, posixpath, zlib, io
import socket, ipaddress, sys
from pygltflib import *

try:
    from PIL import Image as PILImage, ImageDraw, ImageFont
    HAS_PIL = True
except ImportError:
    HAS_PIL = False

# ---------------------------------------------------------------------------
# High-Speed Local & Remote Resource Resolution
# ---------------------------------------------------------------------------

BROWSER_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Connection': 'keep-alive',
}

_SHARED_SESSION = None

def _get_requests_session():
    global _SHARED_SESSION
    if _SHARED_SESSION is None:
        try:
            import requests
            s = requests.Session()
            s.headers.update(BROWSER_HEADERS)
            _SHARED_SESSION = s
        except ImportError:
            _SHARED_SESSION = False
    return _SHARED_SESSION

def convert_sequenced_viewpoints(ctx):
    """
    Translates X3D TimeSensor -> BooleanSequencer -> Viewpoint.set_bind graphs
    into an animated glTF Director Camera track synchronized with the master clock.
    Only creates DirectorCamera when sequenced viewpoint bindings actually exist.
    """
    gltf = ctx.gltf
    bin_blob = ctx.bin_blob
    world_mats = _world_matrices(gltf)
    director_node_idx = None

    def ensure_director_camera():
        nonlocal director_node_idx
        if director_node_idx is not None:
            return director_node_idx
        cam_data_idx = len(gltf.cameras)
        gltf.cameras.append(Camera(
            type="perspective",
            perspective=Perspective(yfov=0.785398, znear=0.1, zfar=2000.0)
        ))
        director_node_idx = len(gltf.nodes)
        gltf.nodes.append(Node(
            name="DirectorCamera",
            camera=cam_data_idx,
            translation=[0.0, 1.5, 5.0],
            rotation=[0.0, 0.0, 0.0, 1.0]
        ))
        gltf.scenes[0].nodes.insert(0, director_node_idx)
        ctx.director_cam_node_idx = director_node_idx
        return director_node_idx

    for scope in ctx.scopes:
        bind_routes = [r for r in scope.root.findall('.//ROUTE') if (r.get('toField') or '').strip() in ('set_bind', 'bind')]
        if not bind_routes:
            continue

        seq_to_vp = {(r.get('fromNode') or '').strip(): (r.get('toNode') or '').strip() for r in bind_routes}

        for ts in scope.root.findall('.//TimeSensor'):
            ts_def = (ts.get('DEF') or '').strip()
            cycle = max(float(ts.get('cycleInterval', '1.0') or '1.0'), 1e-6)
            ts_routes = [r for r in scope.root.findall('.//ROUTE')
                         if (r.get('fromNode') or '').strip() == ts_def and (r.get('toNode') or '').strip() in seq_to_vp]
            if not ts_routes:
                continue

            events = []
            for r in ts_routes:
                bs_name = (r.get('toNode') or '').strip()
                vp_name = seq_to_vp.get(bs_name)
                bs_el = scope.def_map.get(bs_name)
                vp_el = scope.def_map.get(vp_name)
                if bs_el is None or vp_el is None or bs_el.tag != 'BooleanSequencer':
                    continue

                keys = parse_array(bs_el.get('key', ''), float)
                vals = parse_mfbool(bs_el.get('keyValue', ''))
                nav_info = vp_el.find('.//NavigationInfo')
                trans_time = float(nav_info.get('transitionTime', '1.5')) if nav_info is not None else 1.5

                for k, v in zip(keys, vals):
                    if v:
                        events.append((float(k) * cycle, vp_name, vp_el, trans_time))

            if not events:
                continue

            cam_node_idx = ensure_director_camera()
            events.sort(key=lambda e: e[0])

            if events[0][0] > 0.0:
                first_vp = scope.root.find('.//Viewpoint')
                first_name = first_vp.get('DEF') if first_vp is not None else events[0][1]
                events.insert(0, (0.0, first_name, first_vp or events[0][2], 0.0))

            times, pos_samples, rot_samples = [], [], []
            for idx, (t, vp_name, vp_el, trans_time) in enumerate(events):
                vp_node_idx = (ctx.def_to_node_idx.get(scope.prefix + vp_name)
                               or ctx.def_to_node_idx.get(vp_name))
                if vp_node_idx is not None and vp_node_idx < len(world_mats):
                    wm = world_mats[vp_node_idx]
                    t_vec = wm[:3, 3].tolist()
                    r_vec = _mat3_to_quat(wm[:3, :3]).tolist()
                else:
                    t_vec = parse_array(vp_el.get('position', '0 0 10')) or [0.0, 0.0, 10.0]
                    r_vec = axis_angle_to_quat(*(parse_array(vp_el.get('orientation', '0 0 1 0')) or [0.0, 0.0, 1.0, 0.0]))

                if idx > 0 and trans_time > 0.0:
                    t_fly = min(t + trans_time, cycle)
                    times.extend([t, t_fly])
                    pos_samples.extend([pos_samples[-1], t_vec])
                    rot_samples.extend([rot_samples[-1], r_vec])
                else:
                    times.append(t)
                    pos_samples.append(t_vec)
                    rot_samples.append(r_vec)

            if times[-1] < cycle:
                times.append(cycle)
                pos_samples.append(pos_samples[-1])
                rot_samples.append(rot_samples[-1])

            keys_p, pos_clean = sanitize_animation_tracks(times, np.array(pos_samples, dtype=np.float32))
            keys_r, rot_clean = sanitize_animation_tracks(times, np.array(rot_samples, dtype=np.float32))
            for k_i in range(1, len(rot_clean)):
                if np.dot(rot_clean[k_i - 1], rot_clean[k_i]) < 0.0:
                    rot_clean[k_i] = -rot_clean[k_i]

            acc_tp = add_accessor(gltf, bin_blob, keys_p, SCALAR, FLOAT, target=None, add_min_max=True)
            acc_p = add_accessor(gltf, bin_blob, pos_clean, VEC3, FLOAT, target=None)
            acc_tr = (acc_tp if len(keys_r) == len(keys_p) and np.allclose(keys_r, keys_p)
                      else add_accessor(gltf, bin_blob, keys_r, SCALAR, FLOAT, target=None, add_min_max=True))
            acc_r = add_accessor(gltf, bin_blob, rot_clean, VEC4, FLOAT, target=None)

            anim_name = f"Anim_{scope.prefix}{ts_def}"
            anim = next((a for a in gltf.animations if a.name == anim_name), None)
            if anim is None:
                anim = Animation(name=anim_name, samplers=[], channels=[])
                anim.extras = {"duration": cycle}
                gltf.animations.append(anim)

            s_p = len(anim.samplers)
            anim.samplers.append(AnimationSampler(input=acc_tp, output=acc_p, interpolation="LINEAR"))
            anim.channels.append(AnimationChannel(sampler=s_p, target=AnimationChannelTarget(node=cam_node_idx, path="translation")))

            s_r = len(anim.samplers)
            anim.samplers.append(AnimationSampler(input=acc_tr, output=acc_r, interpolation="LINEAR"))
            anim.channels.append(AnimationChannel(sampler=s_r, target=AnimationChannelTarget(node=cam_node_idx, path="rotation")))
            print(f"  INFO: Synthesized Director Camera track for master clock '{ts_def}' ({len(events)} camera cuts)")

# ---------------------------------------------------------------------------
# Security hardening
# ---------------------------------------------------------------------------

def _env_int(name, default):
    try:
        return int(os.environ.get(name, default))
    except (TypeError, ValueError):
        return default

def _env_flag(name, default):
    v = os.environ.get(name)
    return default if v is None else v.strip().lower() in ('1', 'true', 'yes', 'on')

MAX_RESOURCE_BYTES = _env_int('X3D_MAX_RESOURCE_BYTES', 256 * 1024 * 1024)
MAX_OUTPUT_BYTES = _env_int('X3D_MAX_OUTPUT_BYTES', 1024 * 1024 * 1024)
MAX_GLTF_NODES = _env_int('X3D_MAX_NODES', 1000000)
MAX_INLINE_NODES = _env_int('X3D_MAX_INLINES', 5000)
MAX_PROTO_DEPTH = 32
MAX_PROTO_INSTANCES = _env_int('X3D_MAX_PROTO_INSTANCES', 100000)
MAX_PIXELTEXTURE_PIXELS = 2048 * 2048
MAX_RAYCAST_TRIANGLES = 20000
MAX_RAYCAST_ELEMENTS = 4000000
MAX_GLB_ELEMENTS = 2000000
MAX_REDIRECTS = 5

ALLOW_REMOTE = _env_flag('X3D_ALLOW_REMOTE', True)
ALLOW_PRIVATE_HOSTS = _env_flag('X3D_ALLOW_PRIVATE_HOSTS', False)

ALLOWED_LOCAL_ROOTS = []
EXTRA_ALLOWED_ROOTS = [p for p in os.environ.get('X3D_ALLOWED_ROOTS', '').split(os.pathsep) if p]

try:
    from defusedxml import ElementTree as _DEFUSED_ET
except ImportError:
    _DEFUSED_ET = None
_ENTITY_DECL = re.compile(rb'<!ENTITY', re.I)
_xml_fallback_warned = False

def _safe_fromstring(data):
    global _xml_fallback_warned
    if isinstance(data, str):
        data = data.encode('utf-8')
    if len(data) > MAX_RESOURCE_BYTES:
        raise ValueError("XML document exceeds size limit")
    if _DEFUSED_ET is not None:
        return _DEFUSED_ET.fromstring(data, forbid_dtd=False, forbid_entities=True, forbid_external=True)
    if not _xml_fallback_warned:
        print("  WARNING: 'defusedxml' not installed; using fallback entity check. Recommended: pip install defusedxml",
              file=sys.stderr)
        _xml_fallback_warned = True
    probes = [data]
    if data[:2] in (b'\xff\xfe', b'\xfe\xff', b'<\x00', b'\x00<'):
        probes.append(data.decode('utf-16', errors='ignore').encode('utf-8'))
    for p in probes:
        if _ENTITY_DECL.search(p):
            raise ValueError("XML entity declarations are not allowed")
    return ET.fromstring(data)

def _gunzip_capped(data):
    with gzip.GzipFile(fileobj=io.BytesIO(data)) as g:
        out = g.read(MAX_RESOURCE_BYTES + 1)
    if len(out) > MAX_RESOURCE_BYTES:
        raise ValueError("Decompressed data exceeds size limit")
    return out

_PLACEHOLDER_PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=")

def _sniff_image_mime(data):
    if not data:
        return None
    if data[:8] == b'\x89PNG\r\n\x1a\n': return 'image/png'
    if data[:3] == b'\xff\xd8\xff': return 'image/jpeg'
    if data[:4] == b'RIFF' and data[8:12] == b'WEBP': return 'image/webp'
    if data[:12] == b'\xabKTX 20\xbb\r\n\x1a\n': return 'image/ktx2'
    return None

def _sniff_audio_mime(data, hint=""):
    if data:
        if len(data) >= 12 and data[:4] == b'RIFF' and data[8:12] == b'WAVE':
            return 'audio/wav'
        if data[:4] == b'OggS':
            return 'audio/ogg'
        if data[:4] == b'fLaC':
            return 'audio/flac'
        if data[:4] == b'\x1a\x45\xdf\xa3':
            return 'audio/webm'
        if len(data) >= 8 and data[4:8] == b'ftyp':
            return 'audio/mp4'
        if data[:3] == b'ID3' or (len(data) >= 2 and data[0] == 0xFF and (data[1] & 0xE0) == 0xE0):
            return 'audio/mpeg'
    ext = os.path.splitext((hint or '').split('?')[0].split('#')[0])[1].lower()
    ext_map = {
        '.wav': 'audio/wav',
        '.wave': 'audio/wav',
        '.mp3': 'audio/mpeg',
        '.ogg': 'audio/ogg',
        '.oga': 'audio/ogg',
        '.m4a': 'audio/mp4',
        '.mp4': 'audio/mp4',
        '.aac': 'audio/aac',
        '.webm': 'audio/webm',
        '.flac': 'audio/flac',
    }
    return ext_map.get(ext)

# --- local file access ------------------------------------------------------

_BLOCKED_PATH = '\x00blocked-path'

def _looks_unc(p):
    return p.replace('\\', '/').startswith('//')

def _norm_real(p):
    return os.path.normcase(os.path.realpath(p))

def _path_within(path, root):
    try:
        p, r = _norm_real(path), _norm_real(root)
        return os.path.commonpath([p, r]) == r
    except (ValueError, OSError):
        return False

def _is_path_allowed(path):
    if not path or '\x00' in path or _looks_unc(path):
        return False
    return any(_path_within(path, r) for r in ALLOWED_LOCAL_ROOTS)

def _read_local_file(path, limit=None, truncate=False):
    if not _is_path_allowed(path):
        raise PermissionError(
            f"Blocked read outside allowed directories: {path!r} "
            f"(allow it with --allow-root=DIR or X3D_ALLOWED_ROOTS)")
    limit = MAX_RESOURCE_BYTES if limit is None else limit
    with open(os.path.realpath(path), 'rb') as f:
        data = f.read(limit + 1)
    if len(data) > limit:
        if truncate:
            return data[:limit]
        raise ValueError(f"File exceeds size limit ({limit:,} bytes): {path!r}")
    return data

def _configure_allowed_roots(main_path):
    roots = []
    if main_path and not _is_remote(main_path):
        roots += [os.path.dirname(main_path), os.path.dirname(os.path.realpath(main_path))]
    roots += LOCAL_MIRROR_ROOTS + EXTRA_ALLOWED_ROOTS
    ALLOWED_LOCAL_ROOTS[:] = _dedupe([os.path.abspath(r) for r in roots if r])
    print("  Local file access limited to: " + (", ".join(ALLOWED_LOCAL_ROOTS) if ALLOWED_LOCAL_ROOTS else "(none)"))

# --- remote fetching --------------------------------------------------------

def _check_remote_url(url):
    parsed = urllib.parse.urlparse(url)
    scheme = parsed.scheme.lower()
    if scheme not in ('http', 'https'):
        raise ValueError(f"Blocked URL scheme {parsed.scheme!r}")
    if parsed.username or parsed.password:
        raise ValueError("Blocked URL containing credentials")
    host = parsed.hostname
    if not host:
        raise ValueError("Blocked URL without host")
    if ALLOW_PRIVATE_HOSTS:
        return
    port = parsed.port or (443 if scheme == 'https' else 80)
    try:
        infos = socket.getaddrinfo(host, port, type=socket.SOCK_STREAM)
    except socket.gaierror as e:
        raise ValueError(f"Cannot resolve host {host!r}: {e}")
    for info in infos:
        ip = ipaddress.ip_address(info[4][0].split('%')[0])
        if getattr(ip, 'ipv4_mapped', None) is not None:
            ip = ip.ipv4_mapped
        if not ip.is_global:
            raise ValueError(f"Blocked request to non-public address {ip} (host {host!r}); "
                             f"set X3D_ALLOW_PRIVATE_HOSTS=1 to permit")

class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def _http_get_once(url, timeout):
    session = _get_requests_session()
    if session:
        resp = session.get(url, timeout=timeout, allow_redirects=False, stream=True)
        try:
            if 300 <= resp.status_code < 400:
                return resp.status_code, resp.headers, b''
            resp.raise_for_status()
            declared = resp.headers.get('Content-Length', '')
            if declared.isdigit() and int(declared) > MAX_RESOURCE_BYTES:
                raise ValueError("Remote resource exceeds size limit")
            chunks, total = [], 0
            for chunk in resp.iter_content(65536):
                total += len(chunk)
                if total > MAX_RESOURCE_BYTES:
                    raise ValueError("Remote resource exceeds size limit")
                chunks.append(chunk)
            return resp.status_code, resp.headers, b''.join(chunks)
        finally:
            resp.close()
    opener = urllib.request.build_opener(_NoRedirect())
    req = urllib.request.Request(url, headers=BROWSER_HEADERS)
    try:
        with opener.open(req, timeout=timeout) as r:
            body = r.read(MAX_RESOURCE_BYTES + 1)
            if len(body) > MAX_RESOURCE_BYTES:
                raise ValueError("Remote resource exceeds size limit")
            return r.status, r.headers, body
    except urllib.error.HTTPError as e:
        if 300 <= e.code < 400:
            return e.code, e.headers, b''
        raise

def _fetch_remote_bytes_with_url(target: str, timeout: int = 20):
    if not ALLOW_REMOTE:
        raise PermissionError("Remote access disabled (--no-remote / X3D_ALLOW_REMOTE=0)")
    url = target
    for _ in range(MAX_REDIRECTS + 1):
        _check_remote_url(url)
        status, headers, body = _http_get_once(url, timeout)
        if 300 <= status < 400:
            location = headers.get('Location')
            if not location:
                raise ValueError(f"HTTP {status} without Location header")
            url = urllib.parse.urljoin(url, location)
            continue
        return body, url
    raise ValueError("Too many redirects")

def _fetch_remote_bytes(target: str, timeout: int = 20) -> bytes:
    body, _final_url = _fetch_remote_bytes_with_url(target, timeout=timeout)
    return body

LOCAL_MIRROR_ROOTS = [p for p in os.environ.get('X3D_LOCAL_ROOTS', '').split(os.pathsep) if p]
X3D_ALT_ENCODINGS = {'.x3dv', '.wrl', '.x3dvz', '.wrz', '.x3dj', '.json', '.x3db', '.x3dz'}
X3D_UNSUPPORTED_EXTS = {'.x3dv', '.wrl', '.x3dvz', '.wrz', '.x3dj', '.json', '.x3db', '.gltf', '.glb'}

def _is_remote(s):
    return re.match(r'https?://', s, re.I) is not None

def _is_x3d_xml(ref):
    return ref.split('?')[0].lower().endswith('.x3d')

def _is_glb_ref(ref):
    low = ref.strip().lower()
    if low.startswith('data:model/gltf-binary'):
        return True
    return low.split('?')[0].split('#')[0].endswith('.glb')

def _x3d_variants(ref):
    path, sep, query = ref.partition('?')
    stem, ext = os.path.splitext(path)
    if ext.lower() in X3D_ALT_ENCODINGS:
        return [stem + '.x3d' + sep + query, ref]
    return [ref]

def _resolve_ref(base, ref):
    ref = ref.strip().replace('\\', '/')
    if ref.lower().startswith('data:') or _is_remote(ref):
        return ref
    if _is_remote(base):
        if ref.lower().startswith('file:'):
            return _BLOCKED_PATH
        if not base.endswith('/'):
            base = _base_of(base)
        return urllib.parse.urljoin(base, ref)
    if ref.lower().startswith('file:'):
        ref = re.sub(r'^file:(//)?', '', ref, flags=re.I)
        if re.match(r'^/[A-Za-z]:', ref):
            ref = ref[1:]
    ref = urllib.parse.unquote(ref).replace('\\', '/')
    if _looks_unc(ref):
        return _BLOCKED_PATH
    result = os.path.normpath(os.path.join(base, ref))
    return _BLOCKED_PATH if _looks_unc(result) else result

def _base_of(target):
    if _is_remote(target):
        p = urllib.parse.urlparse(target)
        path = p.path or '/'
        dir_path = path.rsplit('/', 1)[0] + '/' if '/' in path else '/'
        return urllib.parse.urlunparse((p.scheme, p.netloc, dir_path, '', '', ''))
    return os.path.dirname(target)

def _read_x3d_bytes_with_url(target):
    if _is_remote(target):
        data, final_target = _fetch_remote_bytes_with_url(target, timeout=15)
    else:
        data, final_target = _read_local_file(target), target
    if data[:2] == b'\x1f\x8b':
        data = _gunzip_capped(data)
    return data, final_target

def _read_x3d_bytes(target):
    data, _final_target = _read_x3d_bytes_with_url(target)
    return data

def _decode_data_uri(uri):
    head, _, payload = uri.partition(',')
    if not payload:
        return None, None
    if len(payload) > (MAX_RESOURCE_BYTES * 4) // 3 + 16:
        raise ValueError("data: URI exceeds size limit")
    mime = head[5:].split(';')[0] or 'application/octet-stream'
    if ';base64' in head.lower():
        return base64.b64decode(payload), mime
    return urllib.parse.unquote_to_bytes(payload), mime

def _load_uri_bytes(uri, base):
    try:
        if uri.lower().startswith('data:'):
            data, _mime = _decode_data_uri(uri)
            return data
        resolved = _resolve_ref(base, uri.split('#')[0])
        for local in _local_paths_for(resolved, base, include_basename_fallback=False):
            p = local.split('?')[0] if not os.path.isfile(local) else local
            if os.path.isfile(p):
                return _read_local_file(p)
        if _is_remote(resolved):
            try:
                return _fetch_remote_bytes(resolved, timeout=15)
            except Exception:
                for local in _local_paths_for(resolved, base, include_basename_fallback=True):
                    p = local.split('?')[0] if not os.path.isfile(local) else local
                    if os.path.isfile(p):
                        return _read_local_file(p)
                raise
    except Exception as e:
        print(f"  WARNING: could not load {uri[:80]!r}: {type(e).__name__}: {e}")
    return None

def _local_paths_for(resolved, base, include_basename_fallback=False):
    if resolved.lower().startswith('data:'):
        return []
    if not _is_remote(resolved):
        return [resolved]
    parsed = urllib.parse.urlparse(resolved)
    rel = urllib.parse.unquote(parsed.path).lstrip('/')
    paths = []
    for root in LOCAL_MIRROR_ROOTS:
        cand = os.path.normpath(os.path.join(root, parsed.hostname or '', rel))
        if _path_within(cand, root):
            paths.append(cand)
    if include_basename_fallback and base and not _is_remote(base) and posixpath.basename(rel):
        paths.append(os.path.normpath(os.path.join(base, posixpath.basename(rel))))
    return paths

def _dedupe(seq):
    seen, out = set(), []
    for x in seq:
        if x not in seen:
            seen.add(x)
            out.append(x)
    return out

def _url_candidates(urls, base, prefer_x3d=True):
    local, remote, fallback_local, data_cands, skipped = [], [], [], [], []
    for url in urls:
        file_part, _, frag = url.partition('#')
        file_part = file_part.strip()
        if not file_part:
            skipped.append((url, 'no file part'))
            continue
        if file_part.lower().startswith('data:'):
            data_cands.append((file_part, frag, 'data'))
            continue
        resolved = _resolve_ref(base, file_part)
        if not _is_remote(resolved):
            for v in _x3d_variants(resolved):
                local.append((v, frag))
        else:
            for p in _local_paths_for(resolved, base, include_basename_fallback=False):
                for v in _x3d_variants(p):
                    local.append((v, frag))
            for v in _x3d_variants(resolved):
                remote.append((v, frag))
            for p in _local_paths_for(resolved, base, include_basename_fallback=True):
                for v in _x3d_variants(p):
                    fallback_local.append((v, frag))
    if prefer_x3d:
        local.sort(key=lambda c: not _is_x3d_xml(c[0]))
        remote.sort(key=lambda c: not _is_x3d_xml(c[0]))
        fallback_local.sort(key=lambda c: not _is_x3d_xml(c[0]))
    seen_local = set(local)
    fallback_local = [c for c in fallback_local if c not in seen_local]
    return (data_cands +
            [(t, f, 'local') for t, f in _dedupe(local)] +
            [(t, f, 'remote') for t, f in _dedupe(remote)] +
            [(t, f, 'local') for t, f in _dedupe(fallback_local)]), skipped


def parse_glb_bytes(data: bytes):
    if len(data) < 12:
        raise ValueError("GLB file too short")
    magic, version, total_len = struct.unpack_from('<III', data, 0)
    if magic != 0x46546C67:
        raise ValueError(f"Invalid GLB magic: 0x{magic:08x}")
    if version != 2:
        raise ValueError(f"Unsupported GLB version: {version}")
    offset = 12
    json_dict = None
    bin_bytes = b''
    limit = min(len(data), total_len)
    while offset + 8 <= limit:
        chunk_len, chunk_type = struct.unpack_from('<II', data, offset)
        offset += 8
        chunk_data = data[offset:offset + chunk_len]
        offset += chunk_len
        if chunk_type == 0x4E4F534A:
            json_dict = json.loads(chunk_data.decode('utf-8'))
        elif chunk_type == 0x004E4942:
            bin_bytes = chunk_data
    if json_dict is None:
        raise ValueError("GLB missing JSON chunk")
    return json_dict, bin_bytes

def _validate_glb_payload(g, bin_bytes):
    if not isinstance(g, dict):
        raise ValueError("GLB JSON root is not an object")

    def arr(key):
        v = g.get(key, [])
        if not isinstance(v, list):
            raise ValueError(f'GLB "{key}" is not an array')
        if len(v) > MAX_GLB_ELEMENTS:
            raise ValueError(f'GLB "{key}" has too many elements')
        for it in v:
            if not isinstance(it, dict):
                raise ValueError(f'GLB "{key}" contains a non-object entry')
        return v

    def idx(v, n, what):
        if v is not None and not (isinstance(v, int) and not isinstance(v, bool) and 0 <= v < n):
            raise ValueError(f"GLB {what} index {v!r} out of range")

    nodes, bvs, accs = arr('nodes'), arr('bufferViews'), arr('accessors')
    bufs, imgs, texs, smps = arr('buffers'), arr('images'), arr('textures'), arr('samplers')
    meshes, mats, skins, cams = arr('meshes'), arr('materials'), arr('skins'), arr('cameras')
    anims = arr('animations')
    arr('scenes')

    for bv in bvs:
        ln, off = bv.get('byteLength'), bv.get('byteOffset', 0)
        if not (isinstance(ln, int) and isinstance(off, int)) or ln < 0 or off < 0:
            raise ValueError("GLB bufferView has invalid byteOffset/byteLength")
        b_i = bv.get('buffer', 0)
        idx(b_i, max(len(bufs), 1), "buffer")
        embedded = (b_i == 0 and (not bufs or not bufs[0].get('uri')))
        if embedded and off + ln > len(bin_bytes):
            raise ValueError("GLB bufferView extends past the embedded binary chunk")
    for acc in accs:
        for key in ('componentType', 'count', 'type'):
            if key not in acc:
                raise ValueError(f"GLB accessor missing '{key}'")
        idx(acc.get('bufferView'), len(bvs), "accessor.bufferView")
    for img in imgs:
        idx(img.get('bufferView'), len(bvs), "image.bufferView")
    for tex in texs:
        idx(tex.get('source'), len(imgs), "texture.source")
        idx(tex.get('sampler'), len(smps), "texture.sampler")
    for m in meshes:
        for p in m.get('primitives') or []:
            for v in (p.get('attributes') or {}).values():
                idx(v, len(accs), "primitive attribute accessor")
            idx(p.get('indices'), len(accs), "primitive.indices")
            idx(p.get('material'), len(mats), "primitive.material")
            for t in p.get('targets') or []:
                for v in t.values():
                    idx(v, len(accs), "morph target accessor")
    for sk in skins:
        idx(sk.get('inverseBindMatrices'), len(accs), "skin.inverseBindMatrices")
        idx(sk.get('skeleton'), len(nodes), "skin.skeleton")
        for j in sk.get('joints') or []:
            idx(j, len(nodes), "skin joint")
    for a in anims:
        samplers = a.get('samplers') or []
        for s in samplers:
            idx(s.get('input'), len(accs), "animation sampler input")
            idx(s.get('output'), len(accs), "animation sampler output")
        for c in a.get('channels') or []:
            idx(c.get('sampler'), len(samplers), "animation channel sampler")
            idx((c.get('target') or {}).get('node'), len(nodes), "animation target node")

    parent = {}
    for i, n in enumerate(nodes):
        idx(n.get('mesh'), len(meshes), "node.mesh")
        idx(n.get('skin'), len(skins), "node.skin")
        idx(n.get('camera'), len(cams), "node.camera")
        for c in n.get('children') or []:
            idx(c, len(nodes), "node child")
            if c == i or c in parent:
                raise ValueError("GLB node graph is not a tree (self-parent or multiple parents)")
            parent[c] = i
    state = [0] * len(nodes)
    for s in range(len(nodes)):
        path, cur = [], s
        while cur is not None and state[cur] == 0:
            state[cur] = 1
            path.append(cur)
            cur = parent.get(cur)
        if cur is not None and state[cur] == 1:
            raise ValueError("GLB node graph contains a cycle")
        for p in path:
            state[p] = 2

def _iter_x3d_docs(urls, base, load_stack=(), tried=None):
    tried = tried if tried is not None else []
    cands, skipped = _url_candidates(urls, base)
    tried.extend(skipped)
    for target, frag, origin in cands:
        if origin == 'data':
            tried.append((target[:48], 'data URI not supported for X3D XML'))
            continue
        ext = os.path.splitext(target.split('?')[0])[1].lower()
        if ext in X3D_UNSUPPORTED_EXTS:
            tried.append((target, f'unsupported format {ext}'))
            continue
        if origin == 'local' and not os.path.isfile(target):
            tried.append((target, 'not found locally'))
            continue
        if target in load_stack:
            tried.append((target, 'cyclic Inline'))
            continue
        try:
            raw_bytes, final_target = _read_x3d_bytes_with_url(target)
            if final_target in load_stack:
                tried.append((final_target, 'cyclic Inline'))
                continue
            try:
                ext_root = _safe_fromstring(raw_bytes)
            except ET.ParseError:
                text = raw_bytes.decode('utf-8', errors='replace')
                text = re.sub(r'<\?xml[^>]+encoding=["\'][^"\']+["\'][^>]*\?>', '<?xml version="1.0"?>', text, count=1)
                ext_root = _safe_fromstring(text.encode('utf-8'))
        except Exception as e:
            tried.append((target, f'{origin}: {type(e).__name__}: {e}'))
            continue
        strip_namespaces(ext_root)
        yield {'root': ext_root, 'target': final_target, 'frag': frag, 'origin': origin}

def _iter_inline_sources(urls, base, load_stack=(), tried=None):
    tried = tried if tried is not None else []
    cands, skipped = _url_candidates(urls, base, prefer_x3d=False)
    tried.extend(skipped)
    for target, frag, origin in cands:
        if _is_glb_ref(target):
            if origin == 'local' and not os.path.isfile(target):
                tried.append((target, 'not found locally'))
                continue
            try:
                final_target = target
                if origin == 'data':
                    raw_bytes, _ = _decode_data_uri(target)
                elif origin == 'remote':
                    raw_bytes, final_target = _fetch_remote_bytes_with_url(target, timeout=15)
                else:
                    raw_bytes = _read_local_file(target)
                src_gltf, src_bin = parse_glb_bytes(raw_bytes)
                _validate_glb_payload(src_gltf, src_bin)
            except Exception as e:
                tried.append((target[:80], f'{origin}: {type(e).__name__}: {e}'))
                continue
            yield {'kind': 'glb', 'gltf': src_gltf, 'bin': src_bin, 'target': final_target, 'frag': frag, 'origin': origin}
            continue

        if origin == 'data':
            tried.append((target[:48], 'unsupported data URI'))
            continue
        ext = os.path.splitext(target.split('?')[0])[1].lower()
        if ext in X3D_UNSUPPORTED_EXTS:
            tried.append((target, f'unsupported format {ext}'))
            continue
        if origin == 'local' and not os.path.isfile(target):
            tried.append((target, 'not found locally'))
            continue
        if target in load_stack:
            tried.append((target, 'cyclic Inline'))
            continue
        try:
            raw_bytes, final_target = _read_x3d_bytes_with_url(target)
            if final_target in load_stack:
                tried.append((final_target, 'cyclic Inline'))
                continue
            try:
                ext_root = _safe_fromstring(raw_bytes)
            except ET.ParseError:
                text = raw_bytes.decode('utf-8', errors='replace')
                text = re.sub(r'<\?xml[^>]+encoding=["\'][^"\']+["\'][^>]*\?>', '<?xml version="1.0"?>', text, count=1)
                ext_root = _safe_fromstring(text.encode('utf-8'))
        except Exception as e:
            tried.append((target, f'{origin}: {type(e).__name__}: {e}'))
            continue
        strip_namespaces(ext_root)
        yield {'kind': 'x3d', 'root': ext_root, 'target': final_target, 'frag': frag, 'origin': origin}

def _absolutize_urls(elem, base):
    for el in elem.iter():
        if el.tag in ('Inline', 'InlineGeometry', 'ImageTexture', 'ExternProtoDeclare', 'AudioClip', 'Script') and el.get('url'):
            out = []
            for u in parse_mfstring(el.get('url')):
                if u.startswith('data:'):
                    out.append(u)
                    continue
                fp, hash_, frag = u.partition('#')
                out.append(_resolve_ref(base, fp) + (hash_ + frag if hash_ else ''))
            el.set('url', ' '.join(f'"{u}"' for u in out))

def _load_extern_proto(extern_el, owner_scope, ctx):
    cache = ctx.extern_proto_cache
    key = id(extern_el)
    if key in cache: return cache[key]
    name = extern_el.get('name')
    urls = parse_mfstring(extern_el.get('url', ''))
    tried, found = [], None
    for res in _iter_x3d_docs(urls, owner_scope.base, ctx.load_stack, tried):
        decls = [d for d in res['root'].iter('ProtoDeclare') if d.get('name')]
        decl = next((d for d in decls if d.get('name') == res['frag']), None) if res['frag'] else None
        if decl is None: decl = next((d for d in decls if d.get('name') == name), None)
        if decl is None and decls: decl = decls[0]
        if decl is None:
            tried.append((res['target'], 'no ProtoDeclare in file'))
            continue
        found = (decl, _base_of(res['target']))
        print(f"  EXTERNPROTO {name:<24} LOADED   ({res['origin']}) -> {res['target']}")
        break
    if found is None:
        print(f"  EXTERNPROTO {name:<24} FAILED   " + '; '.join(f"{u!r}: {why}" for u, why in tried))
    cache[key] = found
    return found

# ---------------------------------------------------------------------------
# Low-Level Conversion Helpers
# ---------------------------------------------------------------------------

def strip_namespaces(node):
    if '}' in node.tag:
        node.tag = node.tag.split('}', 1)[1]
    for k in list(node.attrib.keys()):
        if '}' in k:
            node.attrib[k.split('}', 1)[1]] = node.attrib.pop(k)
    for child in node:
        strip_namespaces(child)

def parse_mfstring(val_str):
    if not val_str: return []
    matches = re.findall(r'"([^"]*)"|\'([^\']*)\'', val_str)
    if matches:
        return [m[0] if m[0] else m[1] for m in matches]
    return val_str.split()

def parse_array(val_str, type_cast=float, default=None):
    if val_str is None: return default if default is not None else []
    if isinstance(val_str, (list, tuple)): return [type_cast(v) for v in val_str]
    val_str = val_str.strip()
    if not val_str: return default if default is not None else []
    return [type_cast(v) for v in val_str.replace(',', ' ').split()]

def parse_mfbool(val_str):
    if not val_str:
        return []
    return [tok.lower() in ('true', '1') for tok in re.split(r'[\s,]+', val_str.strip()) if tok]

def parse_x3d_indices(index_str):
    raw = parse_array(index_str, int)
    polys, current = [], []
    for idx in raw:
        if idx == -1:
            if current: polys.append(current)
            current = []
        else:
            current.append(idx)
    if current: polys.append(current)
    return polys

def to_plain(obj):
    if obj is None: return None
    if isinstance(obj, (bool, int, float, str)): return obj
    if isinstance(obj, np.number): return obj.item()
    if isinstance(obj, np.ndarray): return obj.tolist()
    if isinstance(obj, (list, tuple)): return [to_plain(v) for v in obj if v is not None]
    if isinstance(obj, dict): return {k: to_plain(v) for k, v in obj.items() if v is not None}
    if hasattr(obj, '__dataclass_fields__'):
        return {k: to_plain(getattr(obj, k)) for k in obj.__dataclass_fields__ if getattr(obj, k) not in (None, [], {})}
    if hasattr(obj, '__dict__'):
        return {k: to_plain(v) for k, v in obj.__dict__.items() if not k.startswith('_') and v not in (None, [])}
    return obj

def append_to_buffer(buf: bytearray, data: bytes):
    if len(buf) + len(data) > MAX_OUTPUT_BYTES:
        raise ValueError(f"Output binary exceeds limit of {MAX_OUTPUT_BYTES:,} bytes (X3D_MAX_OUTPUT_BYTES)")
    pad = (4 - len(buf) % 4) % 4
    buf.extend(b'\x00' * pad)
    off = len(buf)
    buf.extend(data)
    return off, len(data)

def axis_angle_to_quat(x, y, z, angle):
    s = math.sin(angle / 2.0)
    length = math.sqrt(x*x + y*y + z*z)
    if length < 1e-8: return [0.0, 0.0, 0.0, 1.0]
    return [(x/length)*s, (y/length)*s, (z/length)*s, math.cos(angle / 2.0)]

def _quat_mul(q1, q2):
    x1, y1, z1, w1 = q1
    x2, y2, z2, w2 = q2
    return [
        w1*x2 + x1*w2 + y1*z2 - z1*y2,
        w1*y2 - x1*z2 + y1*w2 + z1*x2,
        w1*z2 + x1*y2 - y1*x2 + z1*w2,
        w1*w2 - x1*x2 - y1*y2 - z1*z2,
    ]

def _euler_axes_to_quat(axes_angles_rad):
    q = [0.0, 0.0, 0.0, 1.0]
    for ax, ang in axes_angles_rad:
        if ax == 'X':
            qa = axis_angle_to_quat(1.0, 0.0, 0.0, ang)
        elif ax == 'Y':
            qa = axis_angle_to_quat(0.0, 1.0, 0.0, ang)
        else:
            qa = axis_angle_to_quat(0.0, 0.0, 1.0, ang)
        q = _quat_mul(q, qa)
    norm = math.sqrt(sum(c * c for c in q))
    if norm < 1e-12:
        return [0.0, 0.0, 0.0, 1.0]
    return [c / norm for c in q]

def dir_to_quat(d):
    norm = math.sqrt(d[0]**2 + d[1]**2 + d[2]**2)
    if norm < 1e-6: return [0.0, 0.0, 0.0, 1.0]
    dx, dy, dz = d[0]/norm, d[1]/norm, d[2]/norm
    if dz < -0.99999: return [0.0, 0.0, 0.0, 1.0]
    if dz > 0.99999:  return [0.0, 1.0, 0.0, 0.0]
    s = math.sqrt((1.0 - dz) * 2.0)
    return [dy / s, -dx / s, 0.0, s / 2.0]

def compute_normals(positions, indices, ccw=True):
    normals = np.zeros_like(positions, dtype=np.float64)
    tris = indices.reshape(-1, 3).astype(np.int64)
    v0, v1, v2 = positions[tris[:, 0]], positions[tris[:, 1]], positions[tris[:, 2]]
    face_normals = np.cross(v1 - v0, v2 - v0)
    if not ccw: face_normals = -face_normals
    for i in range(3): np.add.at(normals, tris[:, i], face_normals)
    norms = np.linalg.norm(normals, axis=1, keepdims=True)
    bad_norms = (norms < 1e-10).flatten()
    normals[bad_norms] = [0.0, 1.0, 0.0]
    norms[bad_norms] = 1.0
    return (normals / norms).astype(np.float32)

def add_accessor(gltf, bin_blob, data, gltf_type, comp_type, target=None, add_min_max=False):
    off, length = append_to_buffer(bin_blob, data.tobytes())
    bv = BufferView(buffer=0, byteOffset=off, byteLength=length)
    if target is not None:
        bv.target = target
    gltf.bufferViews.append(bv)
    min_v = max_v = None
    if add_min_max and len(data) > 0:
        clean = lambda v: 0.0 if abs(float(v)) < 1e-6 else float(v)
        if data.ndim == 1:
            min_v, max_v = [clean(data.min())], [clean(data.max())]
        else:
            min_v = [clean(x) for x in data.min(axis=0)]
            max_v = [clean(x) for x in data.max(axis=0)]
    gltf.accessors.append(Accessor(bufferView=len(gltf.bufferViews)-1, componentType=comp_type, count=len(data), type=gltf_type, min=min_v, max=max_v))
    return len(gltf.accessors) - 1

def write_glb(gltf_dict: dict, bin_blob: bytearray, output_path: str):
    if 'buffers' not in gltf_dict or not gltf_dict['buffers']: gltf_dict['buffers'] = [{'byteLength': len(bin_blob)}]
    else: gltf_dict['buffers'][0]['byteLength'] = len(bin_blob)

    json_bytes = json.dumps(gltf_dict, separators=(',', ':')).encode('utf-8')
    json_bytes += b'\x20' * ((4 - len(json_bytes) % 4) % 4)
    bin_padded = bytes(bin_blob) + b'\x00' * ((4 - len(bin_blob) % 4) % 4)
    with open(output_path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(json_bytes) + 8 + len(bin_padded)))
        f.write(struct.pack('<II',  len(json_bytes), 0x4E4F534A))
        f.write(json_bytes)
        f.write(struct.pack('<II',  len(bin_padded), 0x004E4942))
        f.write(bin_padded)

# ---------------------------------------------------------------------------
# Matrix Operations & World Transform Resolution
# ---------------------------------------------------------------------------

def compute_world_matrices(gltf_nodes):
    world_mats = [np.eye(4, dtype=np.float32) for _ in gltf_nodes]

    def get_local_matrix(node):
        if getattr(node, 'matrix', None):
            return np.array(node.matrix, dtype=np.float32).reshape((4, 4), order='F')

        t = node.translation or [0.0, 0.0, 0.0]
        r = node.rotation or [0.0, 0.0, 0.0, 1.0]
        s = node.scale or [1.0, 1.0, 1.0]

        mat = np.eye(4, dtype=np.float32)
        qx, qy, qz, qw = r
        r_mat = np.array([
            [1.0 - 2.0*(qy*qy + qz*qz), 2.0*(qx*qy - qz*qw),       2.0*(qx*qz + qy*qw)],
            [2.0*(qx*qy + qz*qw),       1.0 - 2.0*(qx*qx + qz*qz), 2.0*(qy*qz - qx*qw)],
            [2.0*(qx*qz - qy*qw),       2.0*(qy*qz + qx*qw),       1.0 - 2.0*(qx*qx + qy*qy)]
        ], dtype=np.float32)

        mat[0:3, 0:3] = r_mat * np.asarray(s, dtype=np.float32)
        mat[0:3, 3] = t
        return mat

    def dfs(node_idx, parent_mat):
        node = gltf_nodes[node_idx]
        local = get_local_matrix(node)
        world = np.dot(parent_mat, local)
        world_mats[node_idx] = world

        if node.children:
            for child_idx in node.children:
                if 0 <= child_idx < len(gltf_nodes):
                    dfs(child_idx, world)

    if gltf_nodes:
        dfs(0, np.eye(4, dtype=np.float32))
    return world_mats

def _node_local_matrix(node):
    if getattr(node, 'matrix', None):
        return np.array(node.matrix, dtype=np.float64).reshape((4, 4), order='F')
    t = np.asarray(node.translation or [0.0, 0.0, 0.0], dtype=np.float64)
    q = np.asarray(node.rotation or [0.0, 0.0, 0.0, 1.0], dtype=np.float64)
    sc = np.asarray(node.scale or [1.0, 1.0, 1.0], dtype=np.float64)
    x, y, z, w = q
    R = np.array([
        [1.0 - 2.0*(y*y + z*z), 2.0*(x*y - z*w),       2.0*(x*z + y*w)],
        [2.0*(x*y + z*w),       1.0 - 2.0*(x*x + z*z), 2.0*(y*z - x*w)],
        [2.0*(x*z - y*w),       2.0*(y*z + x*w),       1.0 - 2.0*(x*x + y*y)]
    ], dtype=np.float64)
    M = np.eye(4, dtype=np.float64)
    M[:3, :3] = R @ np.diag(sc)
    M[:3, 3] = t
    return M

def _world_matrices(gltf):
    worlds = [None] * len(gltf.nodes)
    def visit(idx, parent):
        if idx < 0 or idx >= len(gltf.nodes): return
        if worlds[idx] is not None: return
        world = parent @ _node_local_matrix(gltf.nodes[idx])
        worlds[idx] = world
        for child in (gltf.nodes[idx].children or []):
            visit(child, world)
    roots = gltf.scenes[0].nodes if gltf.scenes else [0]
    for root_idx in roots or [0]: visit(root_idx, np.eye(4))
    for idx in range(len(gltf.nodes)):
        if worlds[idx] is None: visit(idx, np.eye(4))
    return worlds

# ---------------------------------------------------------------------------
# Metadata Parsing
# ---------------------------------------------------------------------------

def parse_metadata_node(meta_el):
    tag = meta_el.tag
    name = meta_el.get('name', tag)
    if tag == 'MetadataString':
        vals = parse_mfstring(meta_el.get('value', ''))
        return name, vals[0] if len(vals) == 1 else (vals if vals else "")
    elif tag in ('MetadataInteger', 'MetadataFloat', 'MetadataDouble'):
        vals = parse_array(meta_el.get('value', ''))
        return name, vals[0] if len(vals) == 1 else vals
    elif tag == 'MetadataBoolean':
        vals = parse_mfbool(meta_el.get('value', ''))
        return name, vals[0] if len(vals) == 1 else vals
    elif tag == 'MetadataSet':
        d = {}
        for child in meta_el:
            if child.tag.startswith('Metadata'):
                k, v = parse_metadata_node(child)
                d[k] = v
        return name, d
    return name, meta_el.attrib

def generate_geometry_uvs(positions):
    pts = np.asarray(positions, dtype=np.float32).reshape(-1, 3)
    if len(pts) == 0:
        return np.empty((0, 2), dtype=np.float32)
    lo = pts.min(axis=0); hi = pts.max(axis=0)
    extent = np.maximum(hi - lo, 1.0e-8)
    center = (lo + hi) * 0.5
    horizontal = math.hypot(float(extent[0]), float(extent[2]))
    if float(extent[1]) >= 1.35 * max(float(extent[0]), float(extent[2])) and horizontal > 1.0e-7:
        u = (np.arctan2(pts[:, 2] - center[2], pts[:, 0] - center[0]) / (2.0 * np.pi) + 0.5)
        v = (pts[:, 1] - lo[1]) / extent[1]
    else:
        rel = pts - center
        radius = np.linalg.norm(rel, axis=1)
        safe = np.maximum(radius, 1.0e-8)
        u = np.arctan2(rel[:, 2], rel[:, 0]) / (2.0 * np.pi) + 0.5
        y = np.clip(rel[:, 1] / safe, -1.0, 1.0)
        v = 1.0 - np.arccos(y) / np.pi
        if float(extent[2]) < 1.0e-6:
            u = (pts[:, 0] - lo[0]) / extent[0]
            v = (pts[:, 1] - lo[1]) / extent[1]
    return np.column_stack((u, v)).astype(np.float32)

# ---------------------------------------------------------------------------
# Audio Embedding & KHR_audio_emitter Conversion
# ---------------------------------------------------------------------------

def embed_audio(url_str, base_path, ctx, audio_name=None):
    urls = [u.strip() for u in parse_mfstring(url_str) if u.strip()]
    if not urls:
        return None

    for u in urls:
        cache_key = u if u.lower().startswith('data:') else _resolve_ref(base_path, u.split('#')[0])
        if cache_key in ctx.audio_data_cache:
            return ctx.audio_data_cache[cache_key]

    data = None
    mime = None

    for u in urls:
        if u.lower().startswith('data:audio'):
            try:
                raw, data_mime = _decode_data_uri(u)
                m = _sniff_audio_mime(raw, u[:48]) or data_mime
                if raw and m:
                    data, mime = raw, m
                    break
            except Exception:
                continue
        resolved = _resolve_ref(base_path, u.split('#')[0])
        for local in _local_paths_for(resolved, base_path, include_basename_fallback=False):
            local = local.split('?')[0] if not os.path.isfile(local) else local
            if os.path.isfile(local):
                try:
                    raw = _read_local_file(local)
                except (OSError, ValueError) as e:
                    print(f"  WARNING: audio {local!r} not read: {e}")
                    continue
                m = _sniff_audio_mime(raw, local)
                if raw and m:
                    data, mime = raw, m
                    print(f"  AUDIO: embedded local clip {os.path.basename(local)} ({len(data):,} bytes, {mime})")
                    break
        if data:
            break

    if not data:
        for u in urls:
            resolved = _resolve_ref(base_path, u.split('#')[0])
            if not _is_remote(resolved):
                continue
            try:
                raw = _fetch_remote_bytes(resolved, timeout=15)
            except Exception as e:
                print(f"  WARNING: audio {resolved[:80]!r} not fetched: {type(e).__name__}: {e}")
                continue
            m = _sniff_audio_mime(raw, resolved)
            if raw and m:
                data, mime = raw, m
                print(f"  AUDIO: embedded remote clip {posixpath.basename(urllib.parse.urlparse(resolved).path) or resolved[:40]} ({len(data):,} bytes, {mime})")
                break

    if not data:
        for u in urls:
            resolved = _resolve_ref(base_path, u.split('#')[0])
            if not _is_remote(resolved):
                continue
            for local in _local_paths_for(resolved, base_path, include_basename_fallback=True):
                local = local.split('?')[0] if not os.path.isfile(local) else local
                if os.path.isfile(local):
                    try:
                        raw = _read_local_file(local)
                    except (OSError, ValueError):
                        continue
                    m = _sniff_audio_mime(raw, local)
                    if raw and m:
                        data, mime = raw, m
                        print(f"  AUDIO: embedded local fallback clip {os.path.basename(local)} ({len(data):,} bytes, {mime})")
                        break
            if data:
                break

    if data and mime:
        off, length = append_to_buffer(ctx.bin_blob, data)
        ctx.gltf.bufferViews.append(BufferView(buffer=0, byteOffset=off, byteLength=length))
        bv_idx = len(ctx.gltf.bufferViews) - 1
        audio_dict = {"bufferView": bv_idx, "mimeType": mime}
        if audio_name:
            audio_dict["name"] = audio_name
        audio_idx = len(ctx.audio_data)
        ctx.audio_data.append(audio_dict)
    else:
        fallback_url = None
        fallback_mime = None
        for u in urls:
            if u.lower().startswith('data:'):
                continue
            m = _sniff_audio_mime(b'', u)
            if m:
                resolved = _resolve_ref(base_path, u.split('#')[0])
                fallback_url = resolved if _is_remote(resolved) else u
                fallback_mime = m
                break
        if fallback_url is None:
            print(f"  WARNING: AudioClip resource not found and no valid fallback URI: {url_str!r}")
            return None
        print(f"  WARNING: AudioClip bytes unavailable locally; referencing URI {fallback_url[:80]!r}")
        audio_dict = {"uri": fallback_url, "mimeType": fallback_mime}
        if audio_name:
            audio_dict["name"] = audio_name
        audio_idx = len(ctx.audio_data)
        ctx.audio_data.append(audio_dict)

    for u in urls:
        cache_key = u if u.lower().startswith('data:') else _resolve_ref(base_path, u.split('#')[0])
        ctx.audio_data_cache[cache_key] = audio_idx
    return audio_idx

def _handle_sound_node(xml_node, parent_idx, ctx, scope):
    gltf = ctx.gltf
    src = xml_node
    use = xml_node.get('USE')
    if use:
        src = _resolve_or(use, scope.def_map, ctx, xml_node)

    location = parse_array(src.get('location', '0 0 0'), float, default=[0.0, 0.0, 0.0])[:3]
    while len(location) < 3:
        location.append(0.0)
    direction = parse_array(src.get('direction', '0 0 1'), float, default=[0.0, 0.0, 1.0])[:3]
    while len(direction) < 3:
        direction.append(0.0)
    intensity = max(0.0, min(1.0, float(src.get('intensity', '1.0'))))
    min_front = max(0.01, float(src.get('minFront', '1.0')))
    min_back = max(0.01, float(src.get('minBack', '1.0')))
    max_front = max(min_front + 0.01, float(src.get('maxFront', '10.0')))
    max_back = max(0.01, float(src.get('maxBack', '10.0')))
    spatialize = src.get('spatialize', 'true').strip().lower() not in ('false', '0')

    clip_el = src.find('.//AudioClip')
    if clip_el is not None and clip_el.get('USE'):
        clip_el = _resolve_or(clip_el.get('USE'), scope.def_map, ctx, clip_el)

    sound_def = xml_node.get('DEF') or src.get('DEF')
    sound_node_idx = len(gltf.nodes)
    sound_name = scope.prefix + (xml_node.get('DEF') or (use + '_USE' if use else None) or f"Sound_{sound_node_idx}")

    is_directional = spatialize and (max_back < max_front * 0.95)
    if is_directional:
        ratio = max(0.0, min(1.0, max_back / max_front))
        cone_inner = math.pi * 0.5
        cone_outer = math.pi
        cone_outer_gain = ratio
        rot = dir_to_quat(direction)
    else:
        cone_inner = 2.0 * math.pi
        cone_outer = 2.0 * math.pi
        cone_outer_gain = 0.0
        rot = [0.0, 0.0, 0.0, 1.0]

    sound_extras = {
        "x3d_sound": {
            "location": [float(v) for v in location],
            "direction": [float(v) for v in direction],
            "intensity": intensity,
            "minFront": min_front,
            "maxFront": max_front,
            "minBack": min_back,
            "maxBack": max_back,
            "spatialize": spatialize,
        }
    }

    s_node = Node(
        name=sound_name,
        translation=[float(v) for v in location] if (spatialize and any(abs(v) > 1e-7 for v in location)) else None,
        rotation=rot if (is_directional and rot != [0.0, 0.0, 0.0, 1.0]) else None,
        extras=sound_extras
    )
    gltf.nodes.append(s_node)
    if parent_idx is not None:
        p = gltf.nodes[parent_idx]
        if p.children is None:
            p.children = []
        p.children.append(sound_node_idx)

    if xml_node.get('DEF'):
        ctx.def_to_node_idx[scope.prefix + xml_node.get('DEF')] = sound_node_idx
        ctx.def_to_node_idx.setdefault(xml_node.get('DEF'), sound_node_idx)

    if use and (scope.prefix + use) in ctx.def_to_emitter_idx:
        emitter_idx = ctx.def_to_emitter_idx[scope.prefix + use]
        if spatialize:
            s_node.extensions = {"KHR_audio_emitter": {"emitter": emitter_idx}}
        elif emitter_idx not in ctx.global_audio_emitters:
            ctx.global_audio_emitters.append(emitter_idx)
        _preserve_behavior(ctx, scope, xml_node, "scene")
        return

    if clip_el is not None:
        url_str = clip_el.get('url', '')
        loop = clip_el.get('loop', 'false').strip().lower() in ('true', '1')
        enabled = clip_el.get('enabled', 'true').strip().lower() not in ('false', '0')
        start_time = float(clip_el.get('startTime', '0'))
        stop_time = float(clip_el.get('stopTime', '0'))
        pitch = float(clip_el.get('pitch', '1.0'))
        desc = clip_el.get('description', '')
        clip_def = clip_el.get('DEF')
        if clip_def:
            ctx.def_to_node_idx.setdefault(scope.prefix + clip_def, sound_node_idx)
            ctx.def_to_node_idx.setdefault(clip_def, sound_node_idx)

        sound_extras["x3d_audioClip"] = {
            "url": parse_mfstring(url_str),
            "loop": loop,
            "enabled": enabled,
            "startTime": start_time,
            "stopTime": stop_time,
            "pitch": pitch,
            "description": desc,
        }

        audio_idx = embed_audio(url_str, scope.base, ctx, audio_name=desc or clip_def or sound_name)
        if audio_idx is not None:
            source_dict = {
                "name": desc or clip_def or sound_name,
                "gain": 1.0,
                "loop": bool(loop),
                "autoPlay": bool(enabled),
                "audio": audio_idx,
            }
            source_idx = len(ctx.audio_sources)
            ctx.audio_sources.append(source_dict)

            emitter_dict = {
                "name": sound_name,
                "type": "positional" if spatialize else "global",
                "gain": round(intensity, 5),
                "sources": [source_idx],
            }
            if spatialize:
                ref_dist = max(0.01, (min_front + min_back) * 0.5)
                max_dist = max(ref_dist + 0.01, (max_front + max_back) * 0.5)
                pos_props = {
                    "distanceModel": "linear",
                    "refDistance": float(ref_dist),
                    "maxDistance": float(max_dist),
                    "rolloffFactor": 1.0,
                    "shapeType": "cone" if is_directional else "omnidirectional",
                }
                if is_directional:
                    pos_props["coneInnerAngle"] = float(cone_inner)
                    pos_props["coneOuterAngle"] = float(cone_outer)
                    pos_props["coneOuterGain"] = round(float(cone_outer_gain), 5)
                emitter_dict["positional"] = pos_props

            emitter_idx = len(ctx.audio_emitters)
            ctx.audio_emitters.append(emitter_dict)
            if sound_def:
                ctx.def_to_emitter_idx[scope.prefix + sound_def] = emitter_idx

            if spatialize:
                s_node.extensions = {"KHR_audio_emitter": {"emitter": emitter_idx}}
            else:
                ctx.global_audio_emitters.append(emitter_idx)

            ctx.audio_bindings.append({
                "emitter_idx": emitter_idx,
                "source_idx": source_idx,
                "node_idx": sound_node_idx,
                "clip_raw_def": clip_def,
                "sound_raw_def": sound_def,
                "scope": scope,
                "loop": loop,
                "enabled": enabled,
                "start_time": start_time,
                "stop_time": stop_time,
            })

    _preserve_behavior(ctx, scope, xml_node, "scene")

def finalize_audio_bindings(ctx):
    if not ctx.audio_bindings:
        return
    for ab in ctx.audio_bindings:
        scope = ab["scope"]
        source_idx = ab["source_idx"]
        target_names = {n for n in (ab["clip_raw_def"], ab["sound_raw_def"]) if n}
        if not target_names:
            continue

        same_prefix_scopes = [s for s in ctx.scopes if s.prefix == scope.prefix]
        has_touch_trigger = False
        for sc in same_prefix_scopes:
            for r in sc.root.findall('.//ROUTE'):
                if r.get('toNode') not in target_names:
                    continue
                tf = r.get('toField')
                if tf not in ('set_startTime', 'startTime'):
                    continue
                fn = r.get('fromNode')
                src_el = sc.def_map.get(fn)
                if src_el is not None and src_el.tag == 'TouchSensor':
                    ctx.audio_triggers.append({
                        "sensor_key": sc.prefix + fn,
                        "source_idx": source_idx,
                    })
                    has_touch_trigger = True

        if has_touch_trigger and ab["start_time"] <= 0.0:
            ctx.audio_sources[source_idx]["autoPlay"] = False

# ---------------------------------------------------------------------------
# Materials, Textures, PixelTexture, and Shaders
# ---------------------------------------------------------------------------

def _get_or_add_sampler(gltf, mag=9729, min_f=9987, wrap_s=10497, wrap_t=10497):
    for i, s in enumerate(getattr(gltf, "samplers", []) or []):
        if (s.magFilter == mag and s.minFilter == min_f and
            s.wrapS == wrap_s and s.wrapT == wrap_t and
            not getattr(s, "extensions", None) and not getattr(s, "extras", None)):
            return i
    gltf.samplers.append(Sampler(magFilter=mag, minFilter=min_f, wrapS=wrap_s, wrapT=wrap_t))
    return len(gltf.samplers) - 1

def add_raw_image(gltf, bin_blob, img_bytes, mime="image/png", wrap_s=10497, wrap_t=10497):
    off, length = append_to_buffer(bin_blob, img_bytes)
    gltf.bufferViews.append(BufferView(buffer=0, byteOffset=off, byteLength=length))
    gltf.images.append(Image(bufferView=len(gltf.bufferViews)-1, mimeType=mime))
    sampler_idx = _get_or_add_sampler(gltf, mag=9729, min_f=9987, wrap_s=wrap_s, wrap_t=wrap_t)
    gltf.textures.append(Texture(source=len(gltf.images)-1, sampler=sampler_idx))
    return len(gltf.textures) - 1

def _encode_png_rgba(rgba_bytes: bytes, width: int, height: int) -> bytes:
    if HAS_PIL:
        img = PILImage.frombytes("RGBA", (width, height), rgba_bytes)
        buf = io.BytesIO()
        img.save(buf, format="PNG")
        return buf.getvalue()
    def chunk(ctype, data):
        c = ctype + data
        return struct.pack('>I', len(data)) + c + struct.pack('>I', zlib.crc32(c) & 0xFFFFFFFF)
    stride = width * 4
    raw = b''.join(b'\x00' + rgba_bytes[y * stride:(y + 1) * stride] for y in range(height))
    return (
        b'\x89PNG\r\n\x1a\n' +
        chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0)) +
        chunk(b'IDAT', zlib.compress(raw, 6)) +
        chunk(b'IEND', b'')
    )

def embed_pixel_texture(pt_node, gltf, bin_blob, ctx=None):
    repeat_s = pt_node.get('repeatS', 'true').strip().lower() not in ('false', '0')
    repeat_t = pt_node.get('repeatT', 'true').strip().lower() not in ('false', '0')
    wrap_s = 10497 if repeat_s else 33071
    wrap_t = 10497 if repeat_t else 33071

    if ctx is not None:
        cache_key = (id(pt_node), wrap_s, wrap_t)
        if cache_key in ctx.pixel_texture_cache:
            return ctx.pixel_texture_cache[cache_key]

    tokens = pt_node.get('image', '0 0 0').replace(',', ' ').split()
    if len(tokens) < 3:
        return None, 0, False
    try:
        width = int(tokens[0], 0)
        height = int(tokens[1], 0)
        num_comp = int(tokens[2], 0)
    except ValueError:
        return None, 0, False

    if width <= 0 or height <= 0 or num_comp not in (1, 2, 3, 4):
        return None, 0, False
    if width * height > MAX_PIXELTEXTURE_PIXELS:
        print(f"  WARNING: PixelTexture {width}x{height} exceeds {MAX_PIXELTEXTURE_PIXELS:,} pixels; ignored")
        return None, 0, False

    total_px = width * height
    pix_tokens = tokens[3:]
    rgba = bytearray(total_px * 4)
    has_alpha = False

    for idx in range(total_px):
        val = 0
        if idx < len(pix_tokens):
            try:
                val = int(pix_tokens[idx], 0)
            except ValueError:
                val = 0
        if num_comp == 1:
            g = val & 0xFF
            r, g, b, a = g, g, g, 255
        elif num_comp == 2:
            g = (val >> 8) & 0xFF
            a = val & 0xFF
            r, b = g, g
        elif num_comp == 3:
            r = (val >> 16) & 0xFF
            g = (val >> 8) & 0xFF
            b = val & 0xFF
            a = 255
        else:
            r = (val >> 24) & 0xFF
            g = (val >> 16) & 0xFF
            b = (val >> 8) & 0xFF
            a = val & 0xFF
        if a < 255:
            has_alpha = True
        x = idx % width
        y_x3d = idx // width
        y_png = (height - 1) - y_x3d
        off = (y_png * width + x) * 4
        rgba[off] = r
        rgba[off + 1] = g
        rgba[off + 2] = b
        rgba[off + 3] = a

    png_bytes = _encode_png_rgba(bytes(rgba), width, height)
    tex_idx = add_raw_image(gltf, bin_blob, png_bytes, "image/png", wrap_s=wrap_s, wrap_t=wrap_t)
    print(f"  TEXTURE: embedded PixelTexture ({width}x{height}x{num_comp}, {len(png_bytes):,} bytes)")
    res = (tex_idx, num_comp, has_alpha)
    if ctx is not None:
        ctx.pixel_texture_cache[(id(pt_node), wrap_s, wrap_t)] = res
    return res

def embed_texture(url_str, base_path, gltf, bin_blob, wrap_s=10497, wrap_t=10497, ctx=None):
    urls = [u.strip() for u in parse_mfstring(url_str) if u.strip()]
    if ctx is not None:
        for u in urls:
            img_key = u if u.startswith('data:') else _resolve_ref(base_path, u.split('#')[0])
            tex_key = (img_key, wrap_s, wrap_t)
            if tex_key in ctx.texture_cache:
                return ctx.texture_cache[tex_key]
            if img_key in ctx.image_cache:
                img_idx = ctx.image_cache[img_key]
                sampler_idx = _get_or_add_sampler(gltf, mag=9729, min_f=9987, wrap_s=wrap_s, wrap_t=wrap_t)
                gltf.textures.append(Texture(source=img_idx, sampler=sampler_idx))
                tex_idx = len(gltf.textures) - 1
                ctx.texture_cache[tex_key] = tex_idx
                return tex_idx

    data = None
    mime = "image/jpeg"
    matched_key = None

    def accept(raw, source):
        m = _sniff_image_mime(raw)
        if m is None:
            print(f"  WARNING: ignoring texture that is not a PNG/JPEG/WebP/KTX2 image: {str(source)[:80]!r}")
        return m

    for u in urls:
        if u.startswith('data:image'):
            try:
                raw, _m = _decode_data_uri(u)
                m = accept(raw, u[:48])
                if m:
                    data, mime, matched_key = raw, m, u
                    break
            except Exception: continue
        resolved = _resolve_ref(base_path, u.split('#')[0])
        for local in _local_paths_for(resolved, base_path, include_basename_fallback=False):
            local = local.split('?')[0] if not os.path.isfile(local) else local
            if os.path.isfile(local):
                try:
                    raw = _read_local_file(local)
                except (OSError, ValueError) as e:
                    print(f"  WARNING: texture {local!r} not read: {e}")
                    continue
                m = accept(raw, local)
                if m:
                    data, mime, matched_key = raw, m, resolved
                    print(f"  TEXTURE: embedded local image {os.path.basename(local)} ({len(data):,} bytes, {mime})")
                    break
        if data: break

    if not data:
        for u in urls:
            resolved = _resolve_ref(base_path, u.split('#')[0])
            if not _is_remote(resolved): continue
            try:
                raw = _fetch_remote_bytes(resolved, timeout=10)
            except Exception as e:
                print(f"  WARNING: texture {resolved[:80]!r} not fetched: {type(e).__name__}: {e}")
                continue
            m = accept(raw, resolved)
            if m:
                data, mime, matched_key = raw, m, resolved
                break

    if not data:
        for u in urls:
            resolved = _resolve_ref(base_path, u.split('#')[0])
            if not _is_remote(resolved): continue
            for local in _local_paths_for(resolved, base_path, include_basename_fallback=True):
                local = local.split('?')[0] if not os.path.isfile(local) else local
                if os.path.isfile(local):
                    try:
                        raw = _read_local_file(local)
                    except (OSError, ValueError):
                        continue
                    m = accept(raw, local)
                    if m:
                        data, mime, matched_key = raw, m, resolved
                        print(f"  TEXTURE: embedded local fallback image {os.path.basename(local)} ({len(data):,} bytes, {mime})")
                        break
            if data: break

    if not data:
        print(f"  WARNING: ImageTexture resource not found; using 1x1 placeholder: {url_str!r}")
        data = _PLACEHOLDER_PNG
        mime = "image/png"

    tex_idx = add_raw_image(gltf, bin_blob, data, mime, wrap_s=wrap_s, wrap_t=wrap_t)
    if ctx is not None and matched_key is not None:
        img_idx = len(gltf.images) - 1
        ctx.image_cache[matched_key] = img_idx
        ctx.texture_cache[(matched_key, wrap_s, wrap_t)] = tex_idx
    return tex_idx

TT_V_FLIP_CORRECT = True
_TT_MATERIALS = {}

def _x3d_tt_to_khr(trans, scale, rot, center):
    tx, ty = float(trans[0]), float(trans[1])
    sx, sy = float(scale[0]), float(scale[1])
    cx, cy = float(center[0]), float(center[1])
    c, s = math.cos(rot), math.sin(rot)
    if not TT_V_FLIP_CORRECT:
        ox = -sx * (c * cx - s * cy) + cx + tx
        oy = -sy * (s * cx + c * cy) + cy + ty
        return [float(ox), float(oy)], [sx, sy], float(rot)
    bx = cx + tx - (c * sx * cx - s * sy * cy)
    by = cy + ty - (s * sx * cx + c * sy * cy)
    ox = bx - s * sy
    oy = 1.0 - by - c * sy
    return [float(ox), float(oy)], [sx, sy], float(rot)

def _resolve_or(name, def_map, ctx, fallback):
    el = _resolve_def_element(name, def_map, ctx)
    return el if el is not None else fallback

def _resolve_def_element(name, def_map, ctx=None):
    if not name:
        return None
    el = def_map.get(name)
    if el is None and ctx is not None:
        for sc in ctx.scopes:
            if sc.prefix == '' and name in sc.def_map:
                return sc.def_map[name]
    return el

def resolve_material(app_node, def_map, mat_list, gltf, bin_blob, base_path, ctx=None):
    if app_node is None: return None
    if app_node.get('USE'):
        app_node = _resolve_or(app_node.get('USE'), def_map, ctx, app_node)

    mat_node = app_node.find('.//Material')
    img_node = app_node.find('.//ImageTexture')
    pix_node = app_node.find('.//PixelTexture')
    tt_node = app_node.find('.//TextureTransform')

    if mat_node is not None and mat_node.get('USE'):
        mat_node = _resolve_or(mat_node.get('USE'), def_map, ctx, mat_node)
    if img_node is not None and img_node.get('USE'):
        img_node = _resolve_or(img_node.get('USE'), def_map, ctx, img_node)
    if pix_node is not None and pix_node.get('USE'):
        pix_node = _resolve_or(pix_node.get('USE'), def_map, ctx, pix_node)
    if tt_node is not None and tt_node.get('USE'):
        tt_node = _resolve_or(tt_node.get('USE'), def_map, ctx, tt_node)
    if mat_node is None and img_node is None and pix_node is None: return None

    mat_cache_key = (
        id(app_node),
        id(mat_node) if mat_node is not None else None,
        id(img_node) if img_node is not None else None,
        id(pix_node) if pix_node is not None else None,
        id(tt_node) if tt_node is not None else None,
        base_path,
    )
    if ctx is not None and mat_cache_key in ctx.material_cache:
        return ctx.material_cache[mat_cache_key]

    def rgb(attr, default): return parse_array(mat_node.get(attr, '') if mat_node is not None else '', default=list(default)) or list(default)
    diffuse = rgb('diffuseColor', [0.8, 0.8, 0.8])
    emissive = rgb('emissiveColor', [0.0, 0.0, 0.0])
    transparency = float(mat_node.get('transparency', '0') if mat_node is not None else 0)
    roughness = max(0.0, min(1.0, 1.0 - float(mat_node.get('shininess', '0.2') if mat_node is not None else 0.2)))
    alpha = max(0.0, min(1.0, 1.0 - transparency))

    mat_dict = {
        "name": (mat_node.get('DEF', 'X3DMat') if mat_node is not None else "TexturedMat"),
        "doubleSided": True,
        "pbrMetallicRoughness": {
            "baseColorFactor": [max(0., min(1., c)) for c in diffuse[:3]] + [round(alpha, 5)],
            "metallicFactor": 0.0, "roughnessFactor": roughness
        }
    }

    if any(c > 0.0 for c in emissive[:3]):
        mat_dict["emissiveFactor"] = [max(0.0, min(1.0, c)) for c in emissive[:3]]

    tex_idx = None
    pix_has_alpha = False
    replace_base_color = True

    if img_node is not None:
        repeat_s = img_node.get('repeatS', 'true').strip().lower() not in ('false', '0')
        repeat_t = img_node.get('repeatT', 'true').strip().lower() not in ('false', '0')
        wrap_s = 10497 if repeat_s else 33071
        wrap_t = 10497 if repeat_t else 33071
        tex_idx = embed_texture(img_node.get('url', ''), base_path, gltf, bin_blob, wrap_s=wrap_s, wrap_t=wrap_t, ctx=ctx)
    elif pix_node is not None:
        tex_idx, num_comp, pix_has_alpha = embed_pixel_texture(pix_node, gltf, bin_blob, ctx=ctx)
        replace_base_color = num_comp in (3, 4)

    if tex_idx is not None:
        tex_obj = {"index": tex_idx}
        if tt_node is not None:
            trans = parse_array(tt_node.get('translation', '0 0'), default=[0.0, 0.0]) or [0.0, 0.0]
            scale = parse_array(tt_node.get('scale', '1 1'), default=[1.0, 1.0]) or [1.0, 1.0]
            rot = float(tt_node.get('rotation', '0') or '0')
            center = parse_array(tt_node.get('center', '0 0'), default=[0.0, 0.0]) or [0.0, 0.0]

            offset, k_scale, k_rot = _x3d_tt_to_khr(trans, scale, rot, center)
            tex_obj["extensions"] = {
                "KHR_texture_transform": {
                    "offset": offset,
                    "scale": k_scale,
                    "rotation": k_rot
                }
            }
            _TT_MATERIALS.setdefault(id(tt_node), []).append(len(mat_list))
        mat_dict["pbrMetallicRoughness"]["baseColorTexture"] = tex_obj
        if replace_base_color:
            mat_dict["pbrMetallicRoughness"]["baseColorFactor"] = [1.0, 1.0, 1.0, round(alpha, 5)]

    if transparency > 0.01 or pix_has_alpha: mat_dict["alphaMode"] = "BLEND"
    elif transparency > 0:  mat_dict["alphaMode"] = "MASK"; mat_dict["alphaCutoff"] = 0.5

    mat_list.append(mat_dict)
    mat_idx = len(mat_list) - 1
    if ctx is not None:
        ctx.material_cache[mat_cache_key] = mat_idx
    return mat_idx

# ---------------------------------------------------------------------------
# X3D Text Rasterization
# ---------------------------------------------------------------------------

TEXT_SCALE = 1.0

def process_text_primitives(text_node, app_node, gltf, bin_blob, def_map, mat_list, base_path, ctx=None):
    if not HAS_PIL: return None
    if text_node.get('USE'):
        text_node = _resolve_or(text_node.get('USE'), def_map, ctx, text_node)

    base_mat_idx = resolve_material(app_node, def_map, mat_list, gltf, bin_blob, base_path, ctx=ctx)
    if ctx is not None and (id(text_node), base_mat_idx) in ctx.text_mesh_cache:
        return ctx.text_mesh_cache[(id(text_node), base_mat_idx)]

    lines = parse_mfstring(text_node.get('string', ''))
    if not lines: return None
    lines = [ln[:1000] for ln in lines[:100]]

    fs_node = text_node.find('.//FontStyle')
    size, family, justify = 1.0, "SERIF", ["BEGIN", "FIRST"]
    if fs_node is not None:
        if fs_node.get('USE'):
            fs_node = _resolve_or(fs_node.get('USE'), def_map, ctx, fs_node)
        size = float(fs_node.get('size', 1.0))
        family_arr = parse_mfstring(fs_node.get('family', '"SERIF"'))
        if family_arr: family = family_arr[0]
        justify_arr = parse_mfstring(fs_node.get('justify', '"BEGIN" "FIRST"'))
        if justify_arr: justify = justify_arr

    font_size_px = max(48, min(512, int(size * 128 * 2)))
    font = None
    is_sans = "SANS" in family.upper()
    fonts_to_try = (
        ["DejaVuSans.ttf", "LiberationSans-Regular.ttf", "FreeSans.ttf", "arial.ttf", "Arial.ttf", "Helvetica.ttf"]
        if is_sans else
        ["DejaVuSerif.ttf", "LiberationSerif-Regular.ttf", "FreeSerif.ttf", "times.ttf", "Times.ttf", "Times New Roman.ttf", "DejaVuSans.ttf"]
    )
    for fn in fonts_to_try:
        try:
            font = ImageFont.truetype(fn, font_size_px)
            break
        except Exception:
            pass
    if not font:
        try:
            font = ImageFont.load_default(size=font_size_px)
        except TypeError:
            font = ImageFont.load_default()

    dummy_img = PILImage.new("RGBA", (1, 1), (0, 0, 0, 0))
    d = ImageDraw.Draw(dummy_img)
    max_w, total_h, line_heights = 0, 0, []
    for line in lines:
        try:
            bbox = d.textbbox((0, 0), line, font=font)
        except Exception:
            bbox = (0, 0, len(line) * font_size_px * 0.6, font_size_px)
        w = bbox[2] - bbox[0]
        h = bbox[3] - bbox[1] + (font_size_px * 0.2)
        max_w = max(max_w, w)
        line_heights.append(h)
        total_h += h

    width, height = min(max(int(max_w), 1), 8192), min(max(int(total_h), 1), 8192)
    img = PILImage.new("RGBA", (width, height), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    y = 0
    for i, line in enumerate(lines):
        d.text((0, y), line, font=font, fill=(255, 255, 255, 255))
        y += line_heights[i]

    img_io = io.BytesIO()
    img.save(img_io, format="PNG")
    tex_idx = add_raw_image(gltf, bin_blob, img_io.getvalue(), "image/png")

    aspect = float(width) / float(height)
    quad_h = size * len(lines) * TEXT_SCALE
    quad_w = quad_h * aspect

    max_extent = float(text_node.get('maxExtent', '0'))
    if max_extent > 0.0:
        quad_w = max_extent * TEXT_SCALE

    jx = justify[0].upper() if len(justify) > 0 else "BEGIN"
    if jx == "MIDDLE": x0, x1 = -quad_w / 2.0, quad_w / 2.0
    elif jx == "END":  x0, x1 = -quad_w, 0.0
    else:              x0, x1 = 0.0, quad_w

    jy = justify[1].upper() if len(justify) > 1 else "FIRST"
    if jy == "MIDDLE": y0, y1 = -quad_h / 2.0, quad_h / 2.0
    else:              y0, y1 = -quad_h, 0.0

    pos = np.array([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], dtype=np.float32)
    norms = np.array([[0, 0, 1]] * 4, dtype=np.float32)
    uvs = np.array([[0, 1], [1, 1], [1, 0], [0, 0]], dtype=np.float32)
    indices = np.array([0, 1, 2, 0, 2, 3], dtype=np.uint16)

    prim_attrs = {
        "POSITION": add_accessor(gltf, bin_blob, pos, VEC3, FLOAT, target=ARRAY_BUFFER, add_min_max=True),
        "NORMAL":   add_accessor(gltf, bin_blob, norms, VEC3, FLOAT, target=ARRAY_BUFFER),
        "TEXCOORD_0": add_accessor(gltf, bin_blob, uvs, VEC2, FLOAT, target=ARRAY_BUFFER)
    }

    if base_mat_idx is not None and 0 <= base_mat_idx < len(mat_list):
        text_mat = copy.deepcopy(mat_list[base_mat_idx])
        text_mat["name"] = text_mat.get("name", "Mat") + "_Text"
    else:
        text_mat = {
            "name": "TextMat",
            "pbrMetallicRoughness": {
                "baseColorFactor": [1.0, 1.0, 1.0, 1.0],
                "metallicFactor": 0.0,
                "roughnessFactor": 1.0
            }
        }

    text_mat["doubleSided"] = True
    text_mat["alphaMode"] = "BLEND"
    pbr = text_mat.setdefault("pbrMetallicRoughness", {})
    pbr["baseColorTexture"] = {"index": tex_idx}

    bcf = pbr.get("baseColorFactor", [1.0, 1.0, 1.0, 1.0])
    if max(bcf[:3]) < 0.15:
        em = text_mat.get("emissiveFactor", [1.0, 1.0, 1.0])
        if max(em[:3]) > 0.1:
            pbr["baseColorFactor"] = [em[0], em[1], em[2], bcf[3] if len(bcf) > 3 else 1.0]
        else:
            pbr["baseColorFactor"] = [1.0, 1.0, 1.0, bcf[3] if len(bcf) > 3 else 1.0]

    text_color = pbr.get("baseColorFactor", [1.0, 1.0, 1.0, 1.0])[:3]
    if "emissiveFactor" not in text_mat or max(text_mat["emissiveFactor"]) < 0.01:
        text_mat["emissiveFactor"] = [float(c) for c in text_color]

    mat_list.append(text_mat)
    mat_idx = len(mat_list) - 1

    gltf.meshes.append(Mesh(primitives=[{
        "indices": add_accessor(gltf, bin_blob, indices, SCALAR, UNSIGNED_SHORT, target=ELEMENT_ARRAY_BUFFER, add_min_max=True),
        "attributes": prim_attrs,
        "material": mat_idx
    }]))
    mesh_idx = len(gltf.meshes) - 1
    if ctx is not None:
        ctx.text_mesh_cache[(id(text_node), base_mat_idx)] = mesh_idx
    return mesh_idx

# ---------------------------------------------------------------------------
# Mesh Primitives (Box, Rectangle2D, Cylinder, Cone, Sphere, Extrusion)
# ---------------------------------------------------------------------------

def box_to_ifs(box_node):
    hx, hy, hz = [s/2.0 for s in (parse_array(box_node.get('size', '2 2 2')) or [2.0, 2.0, 2.0])]
    p = [
        [ hx,  hy,  hz], [-hx,  hy,  hz], [-hx, -hy,  hz], [ hx, -hy,  hz],
        [ hx,  hy, -hz], [ hx, -hy, -hz], [-hx, -hy, -hz], [-hx,  hy, -hz],
        [ hx,  hy,  hz], [ hx, -hy,  hz], [ hx, -hy, -hz], [ hx,  hy, -hz],
        [-hx,  hy,  hz], [-hx,  hy, -hz], [-hx, -hy, -hz], [-hx, -hy,  hz],
        [ hx,  hy,  hz], [ hx,  hy, -hz], [-hx,  hy, -hz], [-hx,  hy,  hz],
        [ hx, -hy,  hz], [-hx, -hy,  hz], [-hx, -hy, -hz], [ hx, -hy, -hz]
    ]
    u = [[1,1],[0,1],[0,0],[1,0]] * 6
    n = [[0,0,1]]*4 + [[0,0,-1]]*4 + [[1,0,0]]*4 + [[-1,0,0]]*4 + [[0,1,0]]*4 + [[0,-1,0]]*4
    ifs = ET.Element('IndexedFaceSet', {'coordIndex': ' '.join([f"{i*4} {i*4+1} {i*4+2} {i*4+3} -1" for i in range(6)])})
    ET.SubElement(ifs, 'Coordinate', {'point': ' '.join([f"{v[0]} {v[1]} {v[2]}" for v in p])})
    ET.SubElement(ifs, 'TextureCoordinate', {'point': ' '.join([f"{v[0]} {v[1]}" for v in u])})
    ET.SubElement(ifs, 'Normal', {'vector': ' '.join([f"{v[0]} {v[1]} {v[2]}" for v in n])})
    return ifs

def rectangle2d_to_ifs(rect_node):
    raw_size = parse_array(rect_node.get('size', '2 2'), default=[2.0, 2.0]) or [2.0, 2.0]
    sx = float(raw_size[0]) if len(raw_size) > 0 else 2.0
    sy = float(raw_size[1]) if len(raw_size) > 1 else 2.0
    hx, hy = abs(sx) / 2.0, abs(sy) / 2.0
    p = [[-hx, -hy, 0.0], [hx, -hy, 0.0], [hx, hy, 0.0], [-hx, hy, 0.0]]
    u = [[0.0, 0.0], [1.0, 0.0], [1.0, 1.0], [0.0, 1.0]]
    n = [[0.0, 0.0, 1.0]] * 4
    solid = rect_node.get('solid', 'true').strip().lower()
    ifs = ET.Element('IndexedFaceSet', {'coordIndex': '0 1 2 3 -1', 'solid': solid, 'ccw': 'true'})
    ET.SubElement(ifs, 'Coordinate', {'point': ' '.join(f"{v[0]} {v[1]} {v[2]}" for v in p)})
    ET.SubElement(ifs, 'TextureCoordinate', {'point': ' '.join(f"{v[0]} {v[1]}" for v in u)})
    ET.SubElement(ifs, 'Normal', {'vector': ' '.join(f"{v[0]} {v[1]} {v[2]}" for v in n)})
    return ifs

def cylinder_to_ifs(cyl_node):
    height = float(cyl_node.get('height', '2'))
    radius = float(cyl_node.get('radius', '1'))
    bottom = cyl_node.get('bottom', 'true').strip().lower() not in ('false', '0')
    top = cyl_node.get('top', 'true').strip().lower() not in ('false', '0')
    side = cyl_node.get('side', 'true').strip().lower() not in ('false', '0')
    solid = cyl_node.get('solid', 'true').strip().lower()

    seg = 32
    points, normals, tex_coords, coord_index = [], [], [], []
    half_h = height / 2.0

    if side:
        base_v = len(points)
        for i in range(seg + 1):
            u = i / seg
            th = 2.0 * math.pi * u
            cos_th, sin_th = math.cos(th), math.sin(th)
            x, z = radius * cos_th, radius * sin_th
            points.append([x, half_h, z])
            normals.append([cos_th, 0.0, sin_th])
            tex_coords.append([u, 1.0])
            points.append([x, -half_h, z])
            normals.append([cos_th, 0.0, sin_th])
            tex_coords.append([u, 0.0])

        for i in range(seg):
            v0 = base_v + i * 2
            v1 = base_v + i * 2 + 1
            v2 = base_v + (i + 1) * 2 + 1
            v3 = base_v + (i + 1) * 2
            coord_index.extend([v0, v1, v2, v3, -1])

    if top:
        top_center = len(points)
        points.append([0.0, half_h, 0.0])
        normals.append([0.0, 1.0, 0.0])
        tex_coords.append([0.5, 0.5])
        base_top = len(points)
        for i in range(seg):
            th = 2.0 * math.pi * (i / seg)
            cos_th, sin_th = math.cos(th), math.sin(th)
            points.append([radius * cos_th, half_h, radius * sin_th])
            normals.append([0.0, 1.0, 0.0])
            tex_coords.append([0.5 + 0.5 * cos_th, 0.5 - 0.5 * sin_th])
        for i in range(seg):
            coord_index.extend([top_center, base_top + i, base_top + (i + 1) % seg, -1])

    if bottom:
        bot_center = len(points)
        points.append([0.0, -half_h, 0.0])
        normals.append([0.0, -1.0, 0.0])
        tex_coords.append([0.5, 0.5])
        base_bot = len(points)
        for i in range(seg):
            th = 2.0 * math.pi * (i / seg)
            cos_th, sin_th = math.cos(th), math.sin(th)
            points.append([radius * cos_th, -half_h, radius * sin_th])
            normals.append([0.0, -1.0, 0.0])
            tex_coords.append([0.5 + 0.5 * cos_th, 0.5 + 0.5 * sin_th])
        for i in range(seg):
            coord_index.extend([bot_center, base_bot + (i + 1) % seg, base_bot + i, -1])

    ifs = ET.Element('IndexedFaceSet', {
        'coordIndex': ' '.join(str(idx) for idx in coord_index),
        'solid': solid, 'ccw': 'true'
    })
    ET.SubElement(ifs, 'Coordinate', {'point': ' '.join(f"{p[0]} {p[1]} {p[2]}" for p in points)})
    ET.SubElement(ifs, 'Normal', {'vector': ' '.join(f"{n[0]} {n[1]} {n[2]}" for n in normals)})
    ET.SubElement(ifs, 'TextureCoordinate', {'point': ' '.join(f"{t[0]} {t[1]}" for t in tex_coords)})
    return ifs

def cone_to_ifs(cone_node):
    height = float(cone_node.get('height', '2'))
    bottom_radius = float(cone_node.get('bottomRadius', '1'))
    bottom = cone_node.get('bottom', 'true').strip().lower() not in ('false', '0')
    side = cone_node.get('side', 'true').strip().lower() not in ('false', '0')
    solid = cone_node.get('solid', 'true').strip().lower()

    seg = 32
    points, normals, tex_coords, coord_index = [], [], [], []
    half_h = height / 2.0
    slant = math.sqrt(bottom_radius * bottom_radius + height * height)
    ny = bottom_radius / slant if slant > 0 else 0.0
    nr = height / slant if slant > 0 else 1.0

    if side:
        base_v = len(points)
        for i in range(seg + 1):
            u = i / seg
            th = 2.0 * math.pi * u
            cos_th, sin_th = math.cos(th), math.sin(th)
            points.append([0.0, half_h, 0.0])
            normals.append([nr * cos_th, ny, nr * sin_th])
            tex_coords.append([u, 1.0])
            points.append([bottom_radius * cos_th, -half_h, bottom_radius * sin_th])
            normals.append([nr * cos_th, ny, nr * sin_th])
            tex_coords.append([u, 0.0])

        for i in range(seg):
            apex = base_v + i * 2
            v_curr = base_v + i * 2 + 1
            v_next = base_v + (i + 1) * 2 + 1
            coord_index.extend([apex, v_curr, v_next, -1])

    if bottom:
        bot_center = len(points)
        points.append([0.0, -half_h, 0.0])
        normals.append([0.0, -1.0, 0.0])
        tex_coords.append([0.5, 0.5])
        base_bot = len(points)
        for i in range(seg):
            th = 2.0 * math.pi * (i / seg)
            cos_th, sin_th = math.cos(th), math.sin(th)
            points.append([bottom_radius * cos_th, -half_h, bottom_radius * sin_th])
            normals.append([0.0, -1.0, 0.0])
            tex_coords.append([0.5 + 0.5 * cos_th, 0.5 + 0.5 * sin_th])
        for i in range(seg):
            coord_index.extend([bot_center, base_bot + (i + 1) % seg, base_bot + i, -1])

    ifs = ET.Element('IndexedFaceSet', {
        'coordIndex': ' '.join(str(idx) for idx in coord_index),
        'solid': solid, 'ccw': 'true'
    })
    ET.SubElement(ifs, 'Coordinate', {'point': ' '.join(f"{p[0]} {p[1]} {p[2]}" for p in points)})
    ET.SubElement(ifs, 'Normal', {'vector': ' '.join(f"{n[0]} {n[1]} {n[2]}" for n in normals)})
    ET.SubElement(ifs, 'TextureCoordinate', {'point': ' '.join(f"{t[0]} {t[1]}" for t in tex_coords)})
    return ifs


def extrusion_to_ifs(extrusion_node, segments=32):
    cross = parse_array(extrusion_node.get('crossSection', '1 1 1 -1 -1 -1 -1 1 1 1'))
    spine = parse_array(extrusion_node.get('spine', '0 0 0 0 1 0'))
    if len(cross) < 6 or len(cross) % 2 or len(spine) < 6 or len(spine) % 3:
        return None
    section = np.asarray(cross, dtype=np.float64).reshape(-1, 2)
    path = np.asarray(spine, dtype=np.float64).reshape(-1, 3)
    closed = np.linalg.norm(section[0] - section[-1]) < 1e-8
    if closed:
        section = section[:-1]
    if len(section) < 3 or len(path) < 2:
        return None

    raw_scale = parse_array(extrusion_node.get('scale', ''), default=[1.0, 1.0]) or [1.0, 1.0]
    scales = np.asarray(raw_scale, dtype=np.float64).reshape(-1, 2)
    raw_orient = parse_array(extrusion_node.get('orientation', ''), default=[0, 0, 1, 0]) or [0, 0, 1, 0]
    orientations = np.asarray(raw_orient, dtype=np.float64).reshape(-1, 4)

    def station_value(arr, i, default):
        return arr[min(i, len(arr)-1)] if len(arr) else default

    verts = []
    for i, center in enumerate(path):
        if i == 0:
            tangent = path[1] - path[0]
        elif i == len(path)-1:
            tangent = path[-1] - path[-2]
        else:
            tangent = path[i+1] - path[i-1]
        tn = np.linalg.norm(tangent)
        if tn < 1e-10:
            tangent = np.array([0.0, 1.0, 0.0])
        else:
            tangent /= tn
        ref = np.array([1.0, 0.0, 0.0])
        if abs(np.dot(ref, tangent)) > 0.95:
            ref = np.array([0.0, 0.0, 1.0])
        axis_x = ref - np.dot(ref, tangent) * tangent
        axis_x /= max(np.linalg.norm(axis_x), 1e-12)
        axis_z = np.cross(axis_x, tangent)
        axis_z /= max(np.linalg.norm(axis_z), 1e-12)
        frame = np.column_stack((axis_x, tangent, axis_z))
        sc = station_value(scales, i, np.array([1.0, 1.0]))
        ori = station_value(orientations, i, np.array([0.0, 0.0, 1.0, 0.0]))
        rot = axis_angle_to_quat(*ori)
        x, y, z, w = rot
        R = np.array([
            [1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)],
            [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)],
            [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]
        ], dtype=np.float64)
        local = np.column_stack((section[:, 0] * sc[0], np.zeros(len(section)),
                                 section[:, 1] * sc[1]))
        ring = (frame @ (R @ local.T)).T + center
        verts.extend(ring.tolist())

    nsec, nspine = len(section), len(path)
    faces = []
    edge_count = nsec if closed else nsec - 1
    for j in range(nspine - 1):
        for k in range(edge_count):
            kn = (k + 1) % nsec
            a = j*nsec + k
            b = j*nsec + kn
            c = (j+1)*nsec + kn
            d = (j+1)*nsec + k
            faces.append([a, b, c, d])
    if extrusion_node.get('beginCap', 'true').lower() not in ('false', '0'):
        faces.append(list(reversed(range(nsec))))
    if extrusion_node.get('endCap', 'true').lower() not in ('false', '0'):
        faces.append([(nspine-1)*nsec+k for k in range(nsec)])

    coord_idx = ' '.join(' '.join(map(str, f)) + ' -1' for f in faces)
    if extrusion_node.get('ccw', 'true').lower() in ('false', '0'):
        faces = [list(reversed(f)) for f in faces]
        coord_idx = ' '.join(' '.join(map(str, f)) + ' -1' for f in faces)
    ifs = ET.Element('IndexedFaceSet', {
        'coordIndex': coord_idx,
        'solid': extrusion_node.get('solid', 'true'),
        'ccw': 'true'
    })
    ET.SubElement(ifs, 'Coordinate', {
        'point': ' '.join(f'{v[0]:.9g} {v[1]:.9g} {v[2]:.9g}' for v in verts)
    })
    return ifs


def _x3d_script_metadata(script_node):
    fields = []
    for field in script_node.findall('./field'):
        fields.append({
            'name': field.get('name'),
            'type': field.get('type'),
            'accessType': field.get('accessType'),
            'value': field.get('value')
        })
    urls = parse_mfstring(script_node.get('url', ''))
    inline_code = [u for u in urls if u.lstrip().startswith(('ecmascript:', 'javascript:'))]
    return {
        'directOutput': script_node.get('directOutput', 'false').lower() in ('true', '1'),
        'mustEvaluate': script_node.get('mustEvaluate', 'false').lower() in ('true', '1'),
        'fields': fields,
        'url': urls,
        'inlineSource': inline_code
    }


def _sensor_extras(tag, xml_node):
    attrs = {k: v for k, v in xml_node.attrib.items() if k not in ('DEF', 'USE')}
    return {'x3d_' + tag[0].lower() + tag[1:]: attrs,
            'x3d_interaction': {
                'sensorType': tag,
                'runtimeInputRequired': True,
                'outputs': {
                    'CylinderSensor': ['rotation_changed', 'trackPoint_changed', 'isActive', 'isOver', 'offset_changed'],
                    'PlaneSensor': ['translation_changed', 'trackPoint_changed', 'isActive', 'isOver', 'offset_changed'],
                    'StringSensor': ['enteredText', 'finalText', 'isActive']
                }.get(tag, [])
            }}


def _resolve_child(node, tag, def_map, ctx=None):
    found = node.find('.//' + tag)
    if found is not None and found.get('USE'):
        found = _resolve_or(found.get('USE'), def_map, ctx, found)
    return found

def _parse_color_rgba(color_node, def_map, ctx=None):
    if color_node is None:
        return None
    if color_node.get('USE'):
        color_node = _resolve_or(color_node.get('USE'), def_map, ctx, color_node)
    if color_node is None:
        return None
    raw = parse_array(color_node.get('color', color_node.get('colorRGBA', '')))
    if not raw:
        return None
    channels = 4 if color_node.tag == 'ColorRGBA' else 3
    if len(raw) % channels:
        print(f"  WARNING: Ignoring malformed {color_node.tag} color array")
        return None
    values = np.asarray(raw, dtype=np.float32).reshape(-1, channels)
    if channels == 3:
        values = np.concatenate((values, np.ones((len(values), 1), dtype=np.float32)), axis=1)
    return np.clip(values, 0.0, 1.0)

def _make_sphere_primitive(sphere_node, mat_idx, gltf, bin_blob):
    radius = float(sphere_node.get('radius', '1'))
    seg, rings = 32, 16
    pos, uv, idx = [], [], []
    for r in range(rings + 1):
        v = r / rings
        phi = math.pi * v
        sp, cp = math.sin(phi), math.cos(phi)
        for s in range(seg):
            u = s / seg
            th = 2.0 * math.pi * u
            pos.append([radius * sp * math.cos(th), radius * cp, radius * sp * math.sin(th)])
            uv.append([u, 1.0 - v])
    for r in range(rings):
        for s in range(seg):
            a, b, c, d = r * seg + s, r * seg + (s + 1) % seg, (r + 1) * seg + (s + 1) % seg, (r + 1) * seg + s
            if r != 0: idx.extend([a, b, d])
            if r != rings - 1: idx.extend([b, c, d])

    positions = np.asarray(pos, dtype=np.float32)
    normals = positions / max(radius, 1e-12)
    uvs = np.asarray(uv, dtype=np.float32)
    indices = np.asarray(idx, dtype=np.uint32)
    idx_comp = UNSIGNED_SHORT if len(indices) and indices.max() < 65536 else UNSIGNED_INT
    if idx_comp == UNSIGNED_SHORT: indices = indices.astype(np.uint16)

    attrs = {
        "POSITION": add_accessor(gltf, bin_blob, positions, VEC3, FLOAT, target=ARRAY_BUFFER, add_min_max=True),
        "NORMAL": add_accessor(gltf, bin_blob, normals, VEC3, FLOAT, target=ARRAY_BUFFER),
        "TEXCOORD_0": add_accessor(gltf, bin_blob, uvs, VEC2, FLOAT, target=ARRAY_BUFFER),
    }
    prim = {
        "indices": add_accessor(gltf, bin_blob, indices, SCALAR, idx_comp, target=ELEMENT_ARRAY_BUFFER, add_min_max=True),
        "attributes": attrs,
        "mode": 4
    }
    if mat_idx is not None: prim["material"] = mat_idx
    return prim

# ---------------------------------------------------------------------------
# Integrated Mesh & Morph Target (HAnimDisplacer + CoordinateInterpolator)
# ---------------------------------------------------------------------------

GEOM_ELEMENT_TAGS = {
    'IndexedFaceSet', 'IndexedTriangleSet', 'TriangleSet',
    'LineSet', 'IndexedLineSet',
    'Box', 'Rectangle2D', 'Cylinder', 'Cone', 'Extrusion', 'Sphere',
    'InlineGeometry',
}

def _build_faceset_primitive(face_set, owner_node, mat_idx, gltf, bin_blob, def_map, mat_list,
                             current_displacers, ctx, mtd_list_out):
    coord = face_set.find('.//Coordinate')
    if coord is not None and coord.get('USE'):
        coord = _resolve_or(coord.get('USE'), def_map, ctx, coord)
    if coord is None: return None
    raw_pos = parse_array(coord.get('point', ''))
    if not raw_pos: return None
    pos_arr = np.asarray(raw_pos, dtype=np.float32).reshape(-1, 3)
    if len(pos_arr) == 0: return None

    local_mtd = []
    local_disps = list(current_displacers)
    for d in owner_node.findall('.//HAnimDisplacer') + face_set.findall('.//HAnimDisplacer'):
        if d not in local_disps:
            local_disps.append(d)
    for disp in local_disps:
        if disp.get('USE'):
            disp = _resolve_or(disp.get('USE'), def_map, ctx, disp)
        local_mtd.append({'type': 'displacer', 'node': disp})

    incoming_routes = ctx.get_incoming_routes(coord, ['point', 'set_point'])
    incoming_routes += ctx.get_incoming_routes(face_set, ['coord', 'set_coord'])
    for src_node, src_fld in incoming_routes:
        if src_node.tag == 'CoordinateInterpolator':
            raw_keys = parse_array(src_node.get('key', ''), float)
            raw_kvs = parse_array(src_node.get('keyValue', ''), float)
            expected_floats = len(pos_arr) * 3
            if expected_floats > 0:
                num_frames = len(raw_kvs) // expected_floats
                for i in range(min(len(raw_keys), num_frames)):
                    local_mtd.append({'type': 'coord_interp', 'node': src_node, 'key_idx': i})

    if not mtd_list_out and local_mtd:
        mtd_list_out.extend(local_mtd)
    active_mtd = mtd_list_out or local_mtd

    tex_coord = face_set.find('.//TextureCoordinate')
    if tex_coord is not None and tex_coord.get('USE'):
        tex_coord = _resolve_or(tex_coord.get('USE'), def_map, ctx, tex_coord)
    if tex_coord is not None:
        raw_uv = parse_array(tex_coord.get('point', ''))
        uv_arr = np.asarray(raw_uv, dtype=np.float32).reshape(-1, 2) if raw_uv else np.empty((0,2), np.float32)
    else:
        uv_arr = np.empty((0, 2), np.float32)

    generated_uvs = False
    has_explicit_texcoord_index = bool(face_set.get('texCoordIndex', '').strip())
    if not has_explicit_texcoord_index and len(uv_arr) < len(pos_arr):
        uv_arr = generate_geometry_uvs(pos_arr)
        generated_uvs = True
        if tex_coord is not None:
            print(f"  INFO: Generated {len(uv_arr)} geometry UVs for incomplete TextureCoordinate data")
    if len(uv_arr):
        uv_arr[:, 1] = 1.0 - uv_arr[:, 1]

    norm_node = face_set.find('.//Normal')
    if norm_node is not None and norm_node.get('USE'):
        norm_node = _resolve_or(norm_node.get('USE'), def_map, ctx, norm_node)
    raw_norm = parse_array(norm_node.get('vector', '')) if norm_node is not None else []
    norm_arr = np.asarray(raw_norm, dtype=np.float32).reshape(-1, 3) if raw_norm else np.empty((0,3), np.float32)

    color_node = None
    for candidate in (
        _resolve_child(face_set, 'ColorRGBA', def_map, ctx),
        _resolve_child(face_set, 'Color', def_map, ctx),
        _resolve_child(owner_node, 'ColorRGBA', def_map, ctx),
        _resolve_child(owner_node, 'Color', def_map, ctx),
    ):
        if candidate is not None:
            color_node = candidate
            break
    colors = _parse_color_rgba(color_node, def_map, ctx)

    if face_set.tag == 'TriangleSet':
        n = len(pos_arr)
        pos_polys = [[i, i+1, i+2] for i in range(0, n - 2, 3)]
        tex_polys = norm_polys = color_polys = pos_polys
        primitive_mode = 4
    elif face_set.tag == 'LineSet':
        counts = parse_array(face_set.get('vertexCount', ''), int, default=[])
        pos_polys, cursor = [], 0
        for count in counts:
            line = list(range(cursor, min(cursor + count, len(pos_arr))))
            cursor += count
            if len(line) >= 2:
                for k in range(len(line) - 1): pos_polys.append([line[k], line[k+1]])
        tex_polys = norm_polys = color_polys = pos_polys
        primitive_mode = 1
    elif face_set.tag == 'IndexedLineSet':
        source_lines = parse_x3d_indices(face_set.get('coordIndex', ''))
        pos_polys, color_polys = [], []
        color_per_vertex = face_set.get('colorPerVertex', 'true').strip().lower() not in ('false', '0')
        source_color_lines = parse_x3d_indices(face_set.get('colorIndex', '')) if face_set.get('colorIndex') else []
        for line_no, line in enumerate(source_lines):
            if len(line) < 2:
                continue
            if color_per_vertex:
                line_colors = (source_color_lines[line_no]
                               if line_no < len(source_color_lines) else list(line))
                if len(line_colors) < len(line):
                    line_colors = line_colors + list(line[len(line_colors):])
                for k in range(len(line) - 1):
                    pos_polys.append([line[k], line[k + 1]])
                    color_polys.append([line_colors[k], line_colors[k + 1]])
            else:
                if source_color_lines and any(len(v) > 1 for v in source_color_lines):
                    line_color = (source_color_lines[line_no][0]
                                  if line_no < len(source_color_lines) and source_color_lines[line_no]
                                  else line_no)
                elif source_color_lines and source_color_lines[0]:
                    flat_color_indices = source_color_lines[0]
                    line_color = flat_color_indices[line_no] if line_no < len(flat_color_indices) else line_no
                else:
                    line_color = line_no
                for k in range(len(line) - 1):
                    pos_polys.append([line[k], line[k + 1]])
                    color_polys.append([line_color, line_color])
        tex_polys = norm_polys = pos_polys
        primitive_mode = 1
    else:
        pos_polys = parse_x3d_indices(face_set.get('coordIndex') or face_set.get('index', ''))
        tex_polys = parse_x3d_indices(face_set.get('texCoordIndex', '')) if face_set.get('texCoordIndex') else pos_polys
        norm_polys = parse_x3d_indices(face_set.get('normalIndex', '')) if face_set.get('normalIndex') else pos_polys
        color_polys = parse_x3d_indices(face_set.get('colorIndex', '')) if face_set.get('colorIndex') else pos_polys
        primitive_mode = 4

    unified_verts = {}
    p_idx_to_gltf_v_idx = {}
    out_positions, out_uvs, out_normals, out_colors = [], [], [], []
    unified_indices, p_indices_list = [], []

    for pi, poly in enumerate(pos_polys):
        if len(poly) < 2: continue
        t_poly = tex_polys[pi] if pi < len(tex_polys) else poly
        n_poly = norm_polys[pi] if pi < len(norm_polys) else poly
        c_poly = color_polys[pi] if pi < len(color_polys) else poly

        poly_uvs = []
        if len(uv_arr):
            for corner, p_idx_for_uv in enumerate(poly):
                t_idx_for_uv = t_poly[corner] if corner < len(t_poly) else p_idx_for_uv
                poly_uvs.append(uv_arr[t_idx_for_uv] if 0 <= t_idx_for_uv < len(uv_arr) else np.array([0.0, 0.0], dtype=np.float32))
            if generated_uvs and len(poly_uvs) > 1:
                us = [float(v[0]) for v in poly_uvs]
                if max(us) - min(us) > 0.5:
                    poly_uvs = [np.array([float(v[0]) + (1.0 if float(v[0]) < 0.5 else 0.0), float(v[1])], dtype=np.float32) for v in poly_uvs]

        local_sequences = [(0, i, i+1) for i in range(1, len(poly)-1)] if primitive_mode == 4 else [(0, 1)]
        for seq in local_sequences:
            for j in seq:
                p_idx = poly[j]
                t_idx = t_poly[j] if j < len(t_poly) else p_idx
                n_idx = n_poly[j] if j < len(n_poly) else p_idx
                c_idx = c_poly[j] if j < len(c_poly) else p_idx
                uv_value = poly_uvs[j] if j < len(poly_uvs) else (uv_arr[t_idx] if 0 <= t_idx < len(uv_arr) else np.array([0.0, 0.0], dtype=np.float32))
                uv_variant = 1 if generated_uvs and float(uv_value[0]) >= 1.0 else 0
                v_tuple = (p_idx, t_idx, n_idx, c_idx, uv_variant)
                if v_tuple not in unified_verts:
                    v_idx = len(out_positions)
                    unified_verts[v_tuple] = v_idx
                    p_idx_to_gltf_v_idx.setdefault(p_idx, []).append(v_idx)
                    out_positions.append(pos_arr[p_idx] if 0 <= p_idx < len(pos_arr) else [0,0,0])
                    if len(uv_arr): out_uvs.append(uv_value)
                    if len(norm_arr): out_normals.append(norm_arr[n_idx] if 0 <= n_idx < len(norm_arr) else [0,1,0])
                    if colors is not None and len(colors):
                        ci = c_idx if c_idx < len(colors) else 0
                        out_colors.append(colors[ci] if ci < len(colors) else [1,1,1,1])
                    p_indices_list.append(p_idx)
                unified_indices.append(unified_verts[v_tuple])

    if not unified_indices: return None

    positions = np.asarray(out_positions, dtype=np.float32)
    indices = np.asarray(unified_indices, dtype=np.uint32)
    if primitive_mode == 4:
        normals = np.asarray(out_normals, dtype=np.float32) if out_normals else \
            compute_normals(positions, indices, ccw=(face_set.get('ccw','true').strip().lower() not in ('false','0')))
    else:
        normals = np.asarray(out_normals, dtype=np.float32) if out_normals else np.zeros_like(positions, dtype=np.float32)

    idx_comp = UNSIGNED_SHORT if len(indices) and indices.max() < 65536 else UNSIGNED_INT
    if idx_comp == UNSIGNED_SHORT: indices = indices.astype(np.uint16)

    prim_attrs = {"POSITION": add_accessor(gltf, bin_blob, positions, VEC3, FLOAT, target=ARRAY_BUFFER, add_min_max=True)}
    if primitive_mode == 4:
        prim_attrs["NORMAL"] = add_accessor(gltf, bin_blob, normals, VEC3, FLOAT, target=ARRAY_BUFFER)

    if len(out_uvs):
        prim_attrs["TEXCOORD_0"] = add_accessor(gltf, bin_blob, np.asarray(out_uvs, np.float32), VEC2, FLOAT, target=ARRAY_BUFFER)
    elif mat_idx is not None and mat_idx < len(mat_list):
        mat_dict = mat_list[mat_idx]
        has_tex = (
            ("pbrMetallicRoughness" in mat_dict and "baseColorTexture" in mat_dict["pbrMetallicRoughness"]) or
            ("normalTexture" in mat_dict) or ("occlusionTexture" in mat_dict) or ("emissiveTexture" in mat_dict)
        )
        if has_tex and len(positions) > 0:
            mins = positions.min(axis=0)
            maxs = positions.max(axis=0)
            sizes = maxs - mins
            order = np.argsort(sizes)[::-1]
            ax_u, ax_v = order[0], order[1]
            sz_u = max(float(sizes[ax_u]), 1e-6)
            sz_v = max(float(sizes[ax_v]), 1e-6)
            gen_uvs = np.zeros((len(positions), 2), dtype=np.float32)
            gen_uvs[:, 0] = (positions[:, ax_u] - mins[ax_u]) / sz_u
            gen_uvs[:, 1] = 1.0 - (positions[:, ax_v] - mins[ax_v]) / sz_v
            prim_attrs["TEXCOORD_0"] = add_accessor(gltf, bin_blob, gen_uvs, VEC2, FLOAT, target=ARRAY_BUFFER)

    if len(out_colors):
        prim_attrs["COLOR_0"] = add_accessor(gltf, bin_blob, np.asarray(out_colors, np.float32), VEC4, FLOAT, target=ARRAY_BUFFER)

    targets = []
    if active_mtd and primitive_mode == 4:
        for mtd in active_mtd:
            delta_pos = np.zeros_like(positions)
            if mtd['type'] == 'displacer':
                c_idx = parse_array(mtd['node'].get('coordIndex', ''), int)
                raw_disps = parse_array(mtd['node'].get('displacements', ''), float)
                valid_len = (len(raw_disps) // 3) * 3
                disps_np = np.asarray(raw_disps[:valid_len], dtype=np.float32).reshape(-1, 3)
                for d_i, o_idx in enumerate(c_idx):
                    if d_i < len(disps_np) and o_idx in p_idx_to_gltf_v_idx:
                        for v_idx in p_idx_to_gltf_v_idx[o_idx]:
                            delta_pos[v_idx] = disps_np[d_i]
            elif mtd['type'] == 'coord_interp':
                raw_kvs = parse_array(mtd['node'].get('keyValue', ''), float)
                num_verts = len(pos_arr)
                expected_floats = num_verts * 3
                if expected_floats > 0:
                    start_idx = mtd['key_idx'] * expected_floats
                    end_idx = start_idx + expected_floats
                    if end_idx <= len(raw_kvs):
                        t_pos = np.asarray(raw_kvs[start_idx:end_idx], dtype=np.float32).reshape(num_verts, 3)
                        for o_idx, v_idxs in p_idx_to_gltf_v_idx.items():
                            if o_idx < num_verts:
                                delta = t_pos[o_idx] - pos_arr[o_idx]
                                for v_idx in v_idxs:
                                    delta_pos[v_idx] = delta

            d_acc = add_accessor(gltf, bin_blob, delta_pos, VEC3, FLOAT, target=None, add_min_max=True)
            targets.append({"POSITION": d_acc})

    prim_dict = {
        "indices": add_accessor(gltf, bin_blob, indices, SCALAR, idx_comp, target=ELEMENT_ARRAY_BUFFER, add_min_max=True),
        "attributes": prim_attrs,
        "_p_indices": p_indices_list,
        "mode": primitive_mode
    }
    if mat_idx is not None: prim_dict["material"] = mat_idx
    if targets: prim_dict["targets"] = targets

    line_props = _resolve_child(owner_node, 'LineProperties', def_map, ctx)
    if line_props is not None:
        prim_dict["_x3d_lineProperties"] = {
            "linewidthScaleFactor": float(line_props.get('linewidthScaleFactor','1')),
            "linetype": int(line_props.get('linetype','1'))
        }
    return prim_dict

def process_mesh_primitives(geom_nodes, gltf, bin_blob, def_map, mat_list, base_path, temp_skin_info,
                            current_displacers, ctx, mesh_to_mtd):
    primitives = []
    mtd_list = []
    cacheable_single_def = None

    for node in geom_nodes:
        is_direct = node.tag in GEOM_ELEMENT_TAGS
        app_node = None if is_direct else node.find('.//Appearance')
        mat_idx = resolve_material(app_node, def_map, mat_list, gltf, bin_blob, base_path, ctx=ctx)

        raw_geoms = [node] if is_direct else [el for el in node.iter() if el is not node and el.tag in GEOM_ELEMENT_TAGS]

        for g_el in raw_geoms:
            def_el = g_el
            if g_el.get('USE'):
                resolved = _resolve_def_element(g_el.get('USE'), def_map, ctx)
                if resolved is None:
                    continue
                def_el = resolved

            can_cache = (ctx is not None and not current_displacers and def_el.tag != 'InlineGeometry')
            if len(geom_nodes) == 1 and len(raw_geoms) == 1 and can_cache:
                cacheable_single_def = (id(def_el), mat_idx)
                if cacheable_single_def in ctx.geom_mesh_cache:
                    cached_mesh_idx = ctx.geom_mesh_cache[cacheable_single_def]
                    if cached_mesh_idx in ctx.mesh_to_mtd:
                        mesh_to_mtd[cached_mesh_idx] = ctx.mesh_to_mtd[cached_mesh_idx]
                    for p_local_i, p_list in ctx.geom_skin_cache.get(id(def_el), []):
                        temp_skin_info.append((cached_mesh_idx, p_local_i, p_list))
                    return cached_mesh_idx

            if can_cache and id(def_el) in ctx.geom_prim_cache:
                cached_prims, cached_mtd = ctx.geom_prim_cache[id(def_el)]
                for cp in cached_prims:
                    p_copy = {
                        "attributes": dict(cp["attributes"]),
                        "mode": cp.get("mode", 4),
                    }
                    if "indices" in cp:
                        p_copy["indices"] = cp["indices"]
                    if "targets" in cp:
                        p_copy["targets"] = [dict(t) for t in cp["targets"]]
                    if mat_idx is not None:
                        p_copy["material"] = mat_idx
                    if cp.get("_x3d_lineProperties") is not None:
                        p_copy["_x3d_lineProperties"] = dict(cp["_x3d_lineProperties"])
                    if cp.get("_p_indices") is not None:
                        p_copy["_p_indices"] = cp["_p_indices"]
                    primitives.append(p_copy)
                if cached_mtd and not mtd_list:
                    mtd_list.extend(cached_mtd)
                continue

            built_for_def = []
            mtd_for_def = []

            if def_el.tag == 'Sphere':
                sp = _make_sphere_primitive(def_el, mat_idx, gltf, bin_blob)
                if sp: built_for_def.append(sp)
            elif def_el.tag == 'Box':
                p = _build_faceset_primitive(box_to_ifs(def_el), node, mat_idx, gltf, bin_blob, def_map, mat_list,
                                             current_displacers, ctx, mtd_for_def)
                if p: built_for_def.append(p)
            elif def_el.tag == 'Rectangle2D':
                p = _build_faceset_primitive(rectangle2d_to_ifs(def_el), node, mat_idx, gltf, bin_blob, def_map, mat_list,
                                             current_displacers, ctx, mtd_for_def)
                if p: built_for_def.append(p)
            elif def_el.tag == 'Cylinder':
                p = _build_faceset_primitive(cylinder_to_ifs(def_el), node, mat_idx, gltf, bin_blob, def_map, mat_list,
                                             current_displacers, ctx, mtd_for_def)
                if p: built_for_def.append(p)
            elif def_el.tag == 'Cone':
                p = _build_faceset_primitive(cone_to_ifs(def_el), node, mat_idx, gltf, bin_blob, def_map, mat_list,
                                             current_displacers, ctx, mtd_for_def)
                if p: built_for_def.append(p)
            elif def_el.tag == 'Extrusion':
                gen = extrusion_to_ifs(def_el)
                if gen is not None:
                    p = _build_faceset_primitive(gen, node, mat_idx, gltf, bin_blob, def_map, mat_list,
                                                 current_displacers, ctx, mtd_for_def)
                    if p: built_for_def.append(p)
            elif def_el.tag == 'InlineGeometry':
                urls = parse_mfstring(def_el.get('url', ''))
                tried = []
                for res in _iter_x3d_docs(urls, base_path, (), tried):
                    try:
                        ext_root, frag = res['root'], res['frag']
                        sub_target = next((e for e in ext_root.iter() if e.get('DEF') == frag), None) if frag else None
                        if sub_target is None:
                            for gtag in ('IndexedFaceSet', 'IndexedTriangleSet', 'TriangleSet', 'LineSet', 'IndexedLineSet', 'Box', 'Sphere', 'Cone', 'Cylinder', 'Rectangle2D', 'Extrusion'):
                                found_g = ext_root.find(f'.//{gtag}')
                                if found_g is not None:
                                    sub_target = found_g; break
                        if sub_target is not None:
                            if sub_target.tag == 'Sphere':
                                sp = _make_sphere_primitive(sub_target, mat_idx, gltf, bin_blob)
                                if sp: built_for_def.append(sp)
                            else:
                                fs_el = sub_target
                                if sub_target.tag == 'Box': fs_el = box_to_ifs(sub_target)
                                elif sub_target.tag == 'Rectangle2D': fs_el = rectangle2d_to_ifs(sub_target)
                                elif sub_target.tag == 'Cylinder': fs_el = cylinder_to_ifs(sub_target)
                                elif sub_target.tag == 'Cone': fs_el = cone_to_ifs(sub_target)
                                elif sub_target.tag == 'Extrusion': fs_el = extrusion_to_ifs(sub_target)
                                if fs_el is not None:
                                    p = _build_faceset_primitive(fs_el, node, mat_idx, gltf, bin_blob, def_map, mat_list,
                                                                 current_displacers, ctx, mtd_for_def)
                                    if p: built_for_def.append(p)
                            break
                    except Exception as e:
                        print(f"  WARNING: Failed to load InlineGeometry {res['target']}: {e}")
            else:
                p = _build_faceset_primitive(def_el, node, mat_idx, gltf, bin_blob, def_map, mat_list,
                                             current_displacers, ctx, mtd_for_def)
                if p: built_for_def.append(p)

            if built_for_def:
                if can_cache:
                    cache_entries = []
                    for bp in built_for_def:
                        tpl = {k: v for k, v in bp.items() if k != "material"}
                        tpl["attributes"] = dict(bp["attributes"])
                        if "targets" in bp:
                            tpl["targets"] = [dict(t) for t in bp["targets"]]
                        if bp.get("_x3d_lineProperties") is not None:
                            tpl["_x3d_lineProperties"] = dict(bp["_x3d_lineProperties"])
                        cache_entries.append(tpl)
                    ctx.geom_prim_cache[id(def_el)] = (cache_entries, list(mtd_for_def))
                primitives.extend(built_for_def)
                if mtd_for_def and not mtd_list:
                    mtd_list.extend(mtd_for_def)

    if not primitives: return None

    mesh_idx = len(gltf.meshes)
    mesh = Mesh(primitives=[])
    if mtd_list:
        mesh.weights = [float(mtd['node'].get('weight', '0')) if mtd['type'] == 'displacer' else 0.0 for mtd in mtd_list]
        mesh_to_mtd[mesh_idx] = mtd_list
        if ctx is not None:
            ctx.mesh_to_mtd[mesh_idx] = mtd_list

    gltf.meshes.append(mesh)
    skin_entries_for_cache = []
    for p in primitives:
        line_props = p.pop("_x3d_lineProperties", None)
        if line_props:
            mesh.extras = dict(mesh.extras or {})
            mesh.extras.setdefault("x3d_lineProperties", []).append(line_props)
        p_list = p.pop("_p_indices", None)
        mesh.primitives.append(p)
        if p_list is not None:
            p_local_i = len(mesh.primitives) - 1
            temp_skin_info.append((mesh_idx, p_local_i, p_list))
            skin_entries_for_cache.append((p_local_i, p_list))

    if cacheable_single_def is not None and ctx is not None:
        ctx.geom_mesh_cache[cacheable_single_def] = mesh_idx
        if skin_entries_for_cache:
            ctx.geom_skin_cache[cacheable_single_def[0]] = skin_entries_for_cache

    return mesh_idx

def collect_skin_displacers(hum_el, def_map):
    out, seen = [], set()
    def walk(el, in_segment):
        for ch in el:
            if ch.tag == 'HAnimDisplacer':
                if in_segment: continue
                d = def_map.get(ch.get('USE'), ch) if ch.get('USE') else ch
                if id(d) not in seen:
                    seen.add(id(d)); out.append(d)
            else:
                walk(ch, in_segment or ch.tag == 'HAnimSegment')
    walk(hum_el, False)
    return out

def get_local_displacers(node):
    disps = []
    for child in node:
        if child.tag == 'HAnimDisplacer':
            disps.append(child)
        elif child.tag not in ('HAnimSegment', 'HAnimJoint', 'HAnimHumanoid'):
            disps.extend(get_local_displacers(child))
    return disps

# ---------------------------------------------------------------------------
# ParticleSystem & VolumeEmitter Support
# ---------------------------------------------------------------------------

EMITTER_TAGS = {'VolumeEmitter', 'PointEmitter', 'ConeEmitter', 'SurfaceEmitter', 'PolylineEmitter', 'ExplosionEmitter'}
PHYSICS_MODEL_TAGS = {'ForcePhysicsModel', 'WindPhysicsModel', 'BoundedPhysicsModel'}

def _parse_emitter_node(emitter_el, def_map):
    if emitter_el is None:
        return {
            "type": "PointEmitter",
            "position": [0.0, 0.0, 0.0],
            "direction": [0.0, 1.0, 0.0],
            "speed": 0.0,
            "variation": 0.25,
            "mass": 0.0,
            "surfaceArea": 0.0,
            "internal": True,
            "angle": math.pi / 4.0,
            "points": np.empty((0, 3), dtype=np.float64),
            "tris": np.empty((0, 3), dtype=np.int64),
        }
    if emitter_el.get('USE'):
        emitter_el = def_map.get(emitter_el.get('USE'), emitter_el)

    tag = emitter_el.tag
    direction = (parse_array(emitter_el.get('direction', '0 1 0'), float, default=[0.0, 1.0, 0.0]) or [0.0, 1.0, 0.0])[:3]
    position = (parse_array(emitter_el.get('position', '0 0 0'), float, default=[0.0, 0.0, 0.0]) or [0.0, 0.0, 0.0])[:3]
    speed = float(emitter_el.get('speed', '0'))
    variation = max(0.0, float(emitter_el.get('variation', '0.25')))
    mass = float(emitter_el.get('mass', '0'))
    surface_area = float(emitter_el.get('surfaceArea', '0'))
    internal = emitter_el.get('internal', 'true').strip().lower() not in ('false', '0')
    angle = float(emitter_el.get('angle', str(math.pi / 4.0)))

    coord_el = emitter_el.find('.//Coordinate')
    if coord_el is not None and coord_el.get('USE'):
        coord_el = def_map.get(coord_el.get('USE'), coord_el)
    raw_pts = parse_array(coord_el.get('point', ''), float) if coord_el is not None else []
    pts = np.asarray(raw_pts[:(len(raw_pts)//3)*3], dtype=np.float64).reshape(-1, 3) if len(raw_pts) >= 3 else np.empty((0, 3), dtype=np.float64)

    tris_list = []
    if len(pts) > 0:
        for poly in parse_x3d_indices(emitter_el.get('coordIndex', '')):
            valid_poly = [i for i in poly if 0 <= i < len(pts)]
            for k in range(1, len(valid_poly) - 1):
                tris_list.append([valid_poly[0], valid_poly[k], valid_poly[k + 1]])
    tris = np.asarray(tris_list, dtype=np.int64) if tris_list else np.empty((0, 3), dtype=np.int64)

    return {
        "type": tag,
        "position": [float(v) for v in position],
        "direction": [float(v) for v in direction],
        "speed": speed,
        "variation": variation,
        "mass": mass,
        "surfaceArea": surface_area,
        "internal": internal,
        "angle": angle,
        "points": pts,
        "tris": tris,
    }

def _sample_triangle_surfaces(pts, tris, count, rng):
    v0 = pts[tris[:, 0]]
    e1 = pts[tris[:, 1]] - v0
    e2 = pts[tris[:, 2]] - v0
    areas = 0.5 * np.linalg.norm(np.cross(e1, e2), axis=1)
    total_area = float(areas.sum())
    if total_area <= 1e-12:
        idx = rng.integers(0, len(pts), size=count)
        return pts[idx].copy()
    probs = areas / total_area
    chosen = rng.choice(len(tris), size=count, p=probs)
    r1 = rng.random(count)
    r2 = rng.random(count)
    flip = (r1 + r2) > 1.0
    r1[flip] = 1.0 - r1[flip]
    r2[flip] = 1.0 - r2[flip]
    return v0[chosen] + r1[:, None] * e1[chosen] + r2[:, None] * e2[chosen]

def sample_volume_emitter_points(ve_info, count, rng):
    pts = ve_info["points"]
    tris = ve_info["tris"]
    if ve_info["type"] in ("PointEmitter", "ExplosionEmitter", "ConeEmitter") and len(pts) == 0:
        return np.tile(np.asarray(ve_info["position"], dtype=np.float64), (count, 1))

    if len(pts) == 0:
        return np.zeros((count, 3), dtype=np.float64)

    if len(tris) > 0:
        if ve_info["internal"] and len(pts) >= 4 and len(tris) <= MAX_RAYCAST_TRIANGLES:
            used_pts = pts[np.unique(tris)]
            bmin = used_pts.min(axis=0)
            bmax = used_pts.max(axis=0)
            if np.all(bmax - bmin > 1e-7):
                v0 = pts[tris[:, 0]]
                e1 = pts[tris[:, 1]] - v0
                e2 = pts[tris[:, 2]] - v0
                ray_dir = np.array([1.0, 0.1371, 0.2937], dtype=np.float64)
                ray_dir /= np.linalg.norm(ray_dir)
                h = np.cross(ray_dir, e2)
                a = np.einsum('ij,ij->i', e1, h)
                valid = np.abs(a) > 1e-9
                if np.any(valid):
                    v0_v, e1_v, e2_v, h_v = v0[valid], e1[valid], e2[valid], h[valid]
                    f_v = 1.0 / a[valid]
                    collected = []
                    batch_sz = max(16, min(max(count * 4, 256), MAX_RAYCAST_ELEMENTS // max(1, len(v0_v))))
                    for _ in range(12):
                        cand = rng.uniform(bmin, bmax, size=(batch_sz, 3))
                        s = cand[:, None, :] - v0_v[None, :, :]
                        u = f_v[None, :] * np.einsum('btk,tk->bt', s, h_v)
                        q = np.cross(s, e1_v[None, :, :])
                        v = f_v[None, :] * np.dot(q, ray_dir)
                        t = f_v[None, :] * np.einsum('btk,tk->bt', q, e2_v)
                        hits = (t > 1e-7) & (u >= 0.0) & (v >= 0.0) & (u + v <= 1.0)
                        inside = (hits.sum(axis=1) % 2) == 1
                        if np.any(inside):
                            collected.append(cand[inside])
                            if sum(len(c) for c in collected) >= count:
                                break
                    if collected:
                        merged = np.vstack(collected)
                        if len(merged) >= count:
                            return merged[:count]
                        rem = count - len(merged)
                        surf = _sample_triangle_surfaces(pts, tris, rem, rng)
                        return np.vstack([merged, surf])
        return _sample_triangle_surfaces(pts, tris, count, rng)

    if ve_info["internal"] and len(pts) >= 2:
        bmin, bmax = pts.min(axis=0), pts.max(axis=0)
        if np.any(bmax - bmin > 1e-7):
            return rng.uniform(bmin, bmax, size=(count, 3))
    idx = rng.integers(0, len(pts), size=count)
    return pts[idx].copy()

def _sample_particle_velocities(ve_info, count, rng):
    base_dir = np.asarray(ve_info["direction"], dtype=np.float64)
    norm_d = np.linalg.norm(base_dir)
    speed = float(ve_info["speed"])
    variation = float(ve_info["variation"])

    if norm_d < 1e-6:
        dirs = rng.normal(size=(count, 3))
        lens = np.linalg.norm(dirs, axis=1, keepdims=True)
        bad = (lens < 1e-8).flatten()
        dirs[bad] = [0.0, 1.0, 0.0]
        lens[bad] = 1.0
        dirs /= lens
    elif ve_info["type"] == "ConeEmitter":
        u_dir = base_dir / norm_d
        ref = np.array([1.0, 0.0, 0.0]) if abs(u_dir[0]) < 0.9 else np.array([0.0, 1.0, 0.0])
        tx = np.cross(ref, u_dir); tx /= max(np.linalg.norm(tx), 1e-8)
        ty = np.cross(u_dir, tx)
        max_ang = min(math.pi, max(0.0, float(ve_info["angle"])))
        cos_min = math.cos(max_ang)
        cos_th = rng.uniform(cos_min, 1.0, size=count)
        sin_th = np.sqrt(np.maximum(0.0, 1.0 - cos_th * cos_th))
        phi = rng.uniform(0.0, 2.0 * math.pi, size=count)
        dirs = (u_dir[None, :] * cos_th[:, None] +
                tx[None, :] * (sin_th * np.cos(phi))[:, None] +
                ty[None, :] * (sin_th * np.sin(phi))[:, None])
    else:
        u_dir = base_dir / norm_d
        if variation > 0.0:
            jitter = rng.normal(scale=variation * 0.25, size=(count, 3))
            dirs = u_dir[None, :] + jitter
            lens = np.linalg.norm(dirs, axis=1, keepdims=True)
            bad = (lens < 1e-8).flatten()
            dirs[bad] = u_dir
            lens[bad] = 1.0
            dirs /= lens
        else:
            dirs = np.tile(u_dir, (count, 1))

    speeds = np.maximum(0.0, speed * (1.0 + rng.uniform(-variation, variation, size=count)))
    return dirs * speeds[:, None]

def process_particle_system(ps_node, parent_idx, ctx, scope):
    gltf = ctx.gltf
    bin_blob = ctx.bin_blob

    if ps_node.get('USE'):
        use_name = ps_node.get('USE')
        src_idx = ctx.def_to_node_idx.get(scope.prefix + use_name) or ctx.def_to_node_idx.get(use_name)
        if src_idx is not None:
            clone_idx = _clone_gltf_subtree(gltf, src_idx, ctx=ctx)
            if parent_idx is not None:
                p = gltf.nodes[parent_idx]
                if p.children is None: p.children = []
                p.children.append(clone_idx)
            return
        ctx.note_use('ParticleSystem', scope, ps_node)
        return

    enabled = ps_node.get('enabled', 'true').strip().lower() not in ('false', '0')
    create_particles = ps_node.get('createParticles', 'true').strip().lower() not in ('false', '0')
    geometry_type = ps_node.get('geometryType', 'QUAD').strip().upper()
    max_particles = max(0, int(float(ps_node.get('maxParticles', '200'))))
    lifetime = max(0.05, float(ps_node.get('particleLifetime', '5')))
    lifetime_var = max(0.0, float(ps_node.get('lifetimeVariation', '0.25')))
    particle_size = (parse_array(ps_node.get('particleSize', '0.02 0.02'), float, default=[0.02, 0.02]) or [0.02, 0.02])[:2]
    if len(particle_size) == 1:
        particle_size = [particle_size[0], particle_size[0]]
    color_key = parse_array(ps_node.get('colorKey', ''), float)
    tex_coord_key = parse_array(ps_node.get('texCoordKey', ''), float)

    app_node = None
    emitter_el = None
    geom_node = None
    color_ramp_el = None
    physics_els = []

    geom_tags = {
        'Shape', 'Box', 'Sphere', 'Cone', 'Cylinder', 'Rectangle2D', 'Extrusion',
        'IndexedFaceSet', 'IndexedTriangleSet', 'TriangleSet', 'LineSet', 'IndexedLineSet'
    }

    for ch in ps_node:
        cf = ch.get('containerField', '')
        if ch.tag == 'Appearance' or cf == 'appearance':
            app_node = ch
        elif ch.tag in EMITTER_TAGS or cf == 'emitter':
            emitter_el = ch
        elif ch.tag in ('Color', 'ColorRGBA') or cf == 'colorRamp':
            color_ramp_el = ch
        elif ch.tag in PHYSICS_MODEL_TAGS or cf == 'physics':
            physics_els.append(ch)
        elif ch.tag in geom_tags or cf == 'geometry':
            geom_node = ch

    ve_info = _parse_emitter_node(emitter_el, scope.def_map)
    color_ramp = _parse_color_rgba(color_ramp_el, scope.def_map, ctx)

    accel = np.zeros(3, dtype=np.float64)
    mass = float(ve_info.get("mass", 0.0))
    for p_el in physics_els:
        if p_el.get('enabled', 'true').strip().lower() in ('false', '0'):
            continue
        if p_el.tag == 'ForcePhysicsModel':
            force = np.asarray((parse_array(p_el.get('force', '0 -9.8 0'), float, default=[0.0, -9.8, 0.0]) or [0.0, -9.8, 0.0])[:3], dtype=np.float64)
            if mass > 0.0:
                accel += force / mass
        elif p_el.tag == 'WindPhysicsModel':
            wdir = np.asarray((parse_array(p_el.get('direction', '1 0 0'), float, default=[1.0, 0.0, 0.0]) or [1.0, 0.0, 0.0])[:3], dtype=np.float64)
            wn = np.linalg.norm(wdir)
            if wn > 1e-8:
                wdir /= wn
            wspeed = float(p_el.get('speed', '0'))
            accel += wdir * (wspeed * 0.5)

    ps_def = ps_node.get('DEF')
    ps_idx = len(gltf.nodes)
    ps_name = scope.prefix + (ps_def or f"ParticleSystem_{ps_idx}")
    ps_meta = {
        "enabled": enabled,
        "createParticles": create_particles,
        "geometryType": geometry_type,
        "maxParticles": max_particles,
        "particleLifetime": lifetime,
        "lifetimeVariation": lifetime_var,
        "particleSize": [float(v) for v in particle_size],
        "emitter": {
            "type": ve_info["type"],
            "direction": ve_info["direction"],
            "speed": ve_info["speed"],
            "variation": ve_info["variation"],
            "mass": ve_info["mass"],
            "surfaceArea": ve_info["surfaceArea"],
            "internal": ve_info["internal"],
            "vertexCount": int(len(ve_info["points"])),
            "triangleCount": int(len(ve_info["tris"])),
        },
    }
    if color_key:
        ps_meta["colorKey"] = color_key
    if tex_coord_key:
        ps_meta["texCoordKey"] = tex_coord_key

    gltf.nodes.append(Node(name=ps_name, children=[], extras={"x3d_particleSystem": ps_meta}))
    if parent_idx is not None:
        p = gltf.nodes[parent_idx]
        if p.children is None: p.children = []
        p.children.append(ps_idx)
    if ps_def:
        ctx.def_to_node_idx[scope.prefix + ps_def] = ps_idx
        ctx.def_to_node_idx[ps_def] = ps_idx

    if not enabled or not create_particles or max_particles <= 0:
        return

    mat_idx = resolve_material(app_node, scope.def_map, ctx.mat_list, gltf, bin_blob, scope.base, ctx=ctx)
    if mat_idx is None:
        default_col = color_ramp[0].tolist() if (color_ramp is not None and len(color_ramp)) else [1.0, 1.0, 1.0, 1.0]
        mat_dict = {
            "name": f"{ps_name}_Mat",
            "doubleSided": True,
            "pbrMetallicRoughness": {
                "baseColorFactor": [float(c) for c in default_col],
                "metallicFactor": 0.0,
                "roughnessFactor": 0.9
            }
        }
        if default_col[3] < 0.99:
            mat_dict["alphaMode"] = "BLEND"
        ctx.mat_list.append(mat_dict)
        mat_idx = len(ctx.mat_list) - 1

    is_dynamic = (abs(ve_info["speed"]) > 1e-6) or (np.linalg.norm(accel) > 1e-6)
    n_particles = min(max_particles, 160 if is_dynamic else 1000)

    seed = zlib.crc32(ps_name.encode('utf-8')) & 0xFFFFFFFF
    rng = np.random.default_rng(seed)
    spawn_pts = sample_volume_emitter_points(ve_info, n_particles, rng)
    vels = _sample_particle_velocities(ve_info, n_particles, rng)
    lifetimes = np.maximum(0.05, lifetime * (1.0 + rng.uniform(-lifetime_var, lifetime_var, size=n_particles)))

    def _particle_color_at(frac):
        if color_ramp is None or len(color_ramp) == 0:
            return [1.0, 1.0, 1.0, 1.0]
        if len(color_ramp) == 1:
            return color_ramp[0].tolist()
        keys = color_key if len(color_key) == len(color_ramp) else np.linspace(0.0, 1.0, len(color_ramp)).tolist()
        w = get_interp_weights(keys, frac)
        col = np.zeros(4, dtype=np.float32)
        for idx_k, wt in w.items():
            col += color_ramp[idx_k] * float(wt)
        return np.clip(col, 0.0, 1.0).tolist()

    sx, sy = float(particle_size[0]), float(particle_size[1])

    if not is_dynamic and geometry_type != "GEOMETRY":
        if geometry_type == "POINT":
            pos = spawn_pts.astype(np.float32)
            attrs = {"POSITION": add_accessor(gltf, bin_blob, pos, VEC3, FLOAT, target=ARRAY_BUFFER, add_min_max=True)}
            if color_ramp is not None and len(color_ramp):
                cols = np.asarray([_particle_color_at(i / max(1, n_particles - 1)) for i in range(n_particles)], dtype=np.float32)
                attrs["COLOR_0"] = add_accessor(gltf, bin_blob, cols, VEC4, FLOAT, target=ARRAY_BUFFER)
            gltf.meshes.append(Mesh(primitives=[{"attributes": attrs, "material": mat_idx, "mode": 0}]))
            mesh_idx = len(gltf.meshes) - 1
        elif geometry_type == "LINE":
            d_dir = np.asarray(ve_info["direction"], dtype=np.float32)
            dn = float(np.linalg.norm(d_dir))
            d_unit = (d_dir / dn) if dn > 1e-6 else np.array([0.0, 1.0, 0.0], dtype=np.float32)
            seg_len = max(sy, 0.05)
            pos = np.empty((n_particles * 2, 3), dtype=np.float32)
            pos[0::2] = spawn_pts.astype(np.float32)
            pos[1::2] = pos[0::2] + d_unit * seg_len
            idx = np.arange(n_particles * 2, dtype=np.uint32)
            idx_comp = UNSIGNED_SHORT if len(idx) < 65536 else UNSIGNED_INT
            if idx_comp == UNSIGNED_SHORT: idx = idx.astype(np.uint16)
            attrs = {"POSITION": add_accessor(gltf, bin_blob, pos, VEC3, FLOAT, target=ARRAY_BUFFER, add_min_max=True)}
            if color_ramp is not None and len(color_ramp):
                cols = np.repeat(np.asarray([_particle_color_at(i / max(1, n_particles - 1)) for i in range(n_particles)], dtype=np.float32), 2, axis=0)
                attrs["COLOR_0"] = add_accessor(gltf, bin_blob, cols, VEC4, FLOAT, target=ARRAY_BUFFER)
            gltf.meshes.append(Mesh(primitives=[{
                "attributes": attrs,
                "indices": add_accessor(gltf, bin_blob, idx, SCALAR, idx_comp, target=ELEMENT_ARRAY_BUFFER, add_min_max=True),
                "material": mat_idx, "mode": 1
            }]))
            mesh_idx = len(gltf.meshes) - 1
        else:
            hx, hy = sx * 0.5, sy * 0.5
            base_q = np.array([[-hx, -hy, 0.0], [hx, -hy, 0.0], [hx, hy, 0.0], [-hx, hy, 0.0]], dtype=np.float32)
            pos = (spawn_pts[:, None, :].astype(np.float32) + base_q[None, :, :]).reshape(-1, 3)
            norms = np.tile(np.array([[0.0, 0.0, 1.0]], dtype=np.float32), (n_particles * 4, 1))
            uvs = np.tile(np.array([[0.0, 1.0], [1.0, 1.0], [1.0, 0.0], [0.0, 0.0]], dtype=np.float32), (n_particles, 1))
            tris = (np.arange(n_particles, dtype=np.uint32)[:, None] * 4 + np.array([[0, 1, 2, 0, 2, 3]], dtype=np.uint32)).reshape(-1)
            idx_comp = UNSIGNED_SHORT if len(pos) < 65536 else UNSIGNED_INT
            if idx_comp == UNSIGNED_SHORT: tris = tris.astype(np.uint16)
            attrs = {
                "POSITION": add_accessor(gltf, bin_blob, pos, VEC3, FLOAT, target=ARRAY_BUFFER, add_min_max=True),
                "NORMAL": add_accessor(gltf, bin_blob, norms, VEC3, FLOAT, target=ARRAY_BUFFER),
                "TEXCOORD_0": add_accessor(gltf, bin_blob, uvs, VEC2, FLOAT, target=ARRAY_BUFFER),
            }
            if color_ramp is not None and len(color_ramp):
                cols = np.repeat(np.asarray([_particle_color_at(i / max(1, n_particles - 1)) for i in range(n_particles)], dtype=np.float32), 4, axis=0)
                attrs["COLOR_0"] = add_accessor(gltf, bin_blob, cols, VEC4, FLOAT, target=ARRAY_BUFFER)
            gltf.meshes.append(Mesh(primitives=[{
                "attributes": attrs,
                "indices": add_accessor(gltf, bin_blob, tris, SCALAR, idx_comp, target=ELEMENT_ARRAY_BUFFER, add_min_max=True),
                "material": mat_idx, "mode": 4
            }]))
            mesh_idx = len(gltf.meshes) - 1

        cloud_idx = len(gltf.nodes)
        gltf.nodes.append(Node(name=f"{ps_name}_Cloud", mesh=mesh_idx))
        gltf.nodes[ps_idx].children.append(cloud_idx)
        return

    mesh_idx = None
    if geometry_type == "GEOMETRY" and geom_node is not None:
        g_resolved = scope.def_map.get(geom_node.get('USE'), geom_node) if geom_node.get('USE') else geom_node
        if g_resolved.tag == 'Shape':
            mesh_idx = process_mesh_primitives([g_resolved], gltf, bin_blob, scope.def_map, ctx.mat_list,
                                               scope.base, [], [], ctx, {})
        else:
            wrapper_shape = ET.Element('Shape')
            if app_node is not None:
                wrapper_shape.append(copy.deepcopy(app_node))
            wrapper_shape.append(copy.deepcopy(g_resolved))
            mesh_idx = process_mesh_primitives([wrapper_shape], gltf, bin_blob, scope.def_map, ctx.mat_list,
                                               scope.base, [], [], ctx, {})
    elif geometry_type == "POINT":
        pos = np.array([[0.0, 0.0, 0.0]], dtype=np.float32)
        gltf.meshes.append(Mesh(primitives=[{
            "attributes": {"POSITION": add_accessor(gltf, bin_blob, pos, VEC3, FLOAT, target=ARRAY_BUFFER, add_min_max=True)},
            "material": mat_idx, "mode": 0
        }]))
        mesh_idx = len(gltf.meshes) - 1
    elif geometry_type == "LINE":
        d_dir = np.asarray(ve_info["direction"], dtype=np.float32)
        dn = float(np.linalg.norm(d_dir))
        d_unit = (d_dir / dn) if dn > 1e-6 else np.array([0.0, 1.0, 0.0], dtype=np.float32)
        pos = np.array([[0.0, 0.0, 0.0], (d_unit * max(sy, 0.05)).tolist()], dtype=np.float32)
        idx = np.array([0, 1], dtype=np.uint16)
        gltf.meshes.append(Mesh(primitives=[{
            "attributes": {"POSITION": add_accessor(gltf, bin_blob, pos, VEC3, FLOAT, target=ARRAY_BUFFER, add_min_max=True)},
            "indices": add_accessor(gltf, bin_blob, idx, SCALAR, UNSIGNED_SHORT, target=ELEMENT_ARRAY_BUFFER, add_min_max=True),
            "material": mat_idx, "mode": 1
        }]))
        mesh_idx = len(gltf.meshes) - 1

    if mesh_idx is None:
        hx, hy = sx * 0.5, sy * 0.5
        pos = np.array([[-hx, -hy, 0.0], [hx, -hy, 0.0], [hx, hy, 0.0], [-hx, hy, 0.0]], dtype=np.float32)
        norms = np.array([[0.0, 0.0, 1.0]] * 4, dtype=np.float32)
        uvs = np.array([[0.0, 1.0], [1.0, 1.0], [1.0, 0.0], [0.0, 0.0]], dtype=np.float32)
        idx = np.array([0, 1, 2, 0, 2, 3], dtype=np.uint16)
        gltf.meshes.append(Mesh(primitives=[{
            "attributes": {
                "POSITION": add_accessor(gltf, bin_blob, pos, VEC3, FLOAT, target=ARRAY_BUFFER, add_min_max=True),
                "NORMAL": add_accessor(gltf, bin_blob, norms, VEC3, FLOAT, target=ARRAY_BUFFER),
                "TEXCOORD_0": add_accessor(gltf, bin_blob, uvs, VEC2, FLOAT, target=ARRAY_BUFFER),
            },
            "indices": add_accessor(gltf, bin_blob, idx, SCALAR, UNSIGNED_SHORT, target=ELEMENT_ARRAY_BUFFER, add_min_max=True),
            "material": mat_idx, "mode": 4
        }]))
        mesh_idx = len(gltf.meshes) - 1

    if not is_dynamic:
        for i in range(n_particles):
            c_idx = len(gltf.nodes)
            gltf.nodes.append(Node(
                name=f"{ps_name}_P{i}",
                mesh=mesh_idx,
                translation=[float(v) for v in spawn_pts[i]]
            ))
            gltf.nodes[ps_idx].children.append(c_idx)
        return

    anim_name = f"Anim_{ps_name}"
    samplers, channels = [], []
    n_samples = 5

    def _pos_at(i, tau):
        t_local = tau * float(lifetimes[i])
        return spawn_pts[i] + vels[i] * t_local + 0.5 * accel * (t_local * t_local)

    def _scale_at(tau):
        if tau < 0.08:
            s = max(0.05, tau / 0.08)
        elif tau > 0.85:
            s = max(0.0, (1.0 - tau) / 0.15)
        else:
            s = 1.0
        return [s, s, s]

    for i in range(n_particles):
        phi = i / float(n_particles)
        p_node_idx = len(gltf.nodes)
        init_tau = (1.0 - phi) % 1.0
        init_pos = _pos_at(i, init_tau)
        init_scl = _scale_at(init_tau)
        gltf.nodes.append(Node(
            name=f"{ps_name}_P{i}",
            mesh=mesh_idx,
            translation=[float(v) for v in init_pos],
            scale=[float(v) for v in init_scl]
        ))
        gltf.nodes[ps_idx].children.append(p_node_idx)

        times_i, pos_i, scl_i = [], [], []
        if i == 0:
            for k in range(n_samples):
                tau = k / float(n_samples - 1)
                times_i.append(tau * lifetime)
                pos_i.append(_pos_at(i, tau))
                scl_i.append(_scale_at(tau))
        else:
            t_reset = phi * lifetime
            eps = min(1e-4, 0.1 * min(t_reset, lifetime - t_reset))
            tau_0 = 1.0 - phi
            taus_1 = np.linspace(tau_0, 1.0, max(2, int(round(n_samples * phi))))
            for m, tau in enumerate(taus_1):
                t_val = 0.0 if m == 0 else (t_reset - eps if m == len(taus_1) - 1 else (tau - tau_0) * lifetime)
                times_i.append(t_val)
                pos_i.append(_pos_at(i, float(tau)))
                scl_i.append([0.0, 0.0, 0.0] if m == len(taus_1) - 1 else _scale_at(float(tau)))

            times_i.append(t_reset)
            pos_i.append(_pos_at(i, 0.0))
            scl_i.append([0.0, 0.0, 0.0])

            taus_2 = np.linspace(0.0, tau_0, max(2, int(round(n_samples * (1.0 - phi)))))
            for m, tau in enumerate(taus_2):
                t_val = t_reset + eps if m == 0 else (lifetime if m == len(taus_2) - 1 else t_reset + float(tau) * lifetime)
                times_i.append(t_val)
                pos_i.append(_pos_at(i, float(tau)))
                scl_i.append(_scale_at(float(tau)))

        t_arr = np.asarray(times_i, dtype=np.float32)
        p_arr = np.asarray(pos_i, dtype=np.float32)
        s_arr = np.asarray(scl_i, dtype=np.float32)
        t_clean, p_clean = sanitize_animation_tracks(t_arr, p_arr)
        t_clean_s, s_clean = sanitize_animation_tracks(t_arr, s_arr)

        acc_t_p = add_accessor(gltf, bin_blob, t_clean, SCALAR, FLOAT, target=None, add_min_max=True)
        acc_p = add_accessor(gltf, bin_blob, p_clean, VEC3, FLOAT, target=None)
        samplers.append(AnimationSampler(input=acc_t_p, output=acc_p, interpolation="LINEAR"))
        channels.append(AnimationChannel(sampler=len(samplers)-1, target=AnimationChannelTarget(node=p_node_idx, path="translation")))

        acc_t_s = acc_t_p if len(t_clean_s) == len(t_clean) and np.allclose(t_clean_s, t_clean) else add_accessor(gltf, bin_blob, t_clean_s, SCALAR, FLOAT, target=None, add_min_max=True)
        acc_s = add_accessor(gltf, bin_blob, s_clean, VEC3, FLOAT, target=None)
        samplers.append(AnimationSampler(input=acc_t_s, output=acc_s, interpolation="LINEAR"))
        channels.append(AnimationChannel(sampler=len(samplers)-1, target=AnimationChannelTarget(node=p_node_idx, path="scale")))

    anim = Animation(name=anim_name, samplers=samplers, channels=channels)
    anim.extras = {"duration": float(lifetime)}
    gltf.animations.append(anim)
    ctx.particle_anim_names.append(anim_name)

# ---------------------------------------------------------------------------
# Scope, Context, and Tag Handlers
# ---------------------------------------------------------------------------

MAX_INLINE_DEPTH = 16
STRUCTURAL_TAGS = {
    'Transform', 'Group', 'HAnimJoint', 'HAnimSegment', 'HAnimHumanoid', 'HAnimSite',
    'LayerSet', 'Layer', 'Billboard'
}
IGNORED_BEHAVIOUR_TAGS = {
    'NavigationInfo',
}
HANDLED_TAGS = STRUCTURAL_TAGS | {
    'X3D', 'head', 'meta', 'Scene',
    'Shape', 'Appearance', 'Material', 'ImageTexture', 'PixelTexture', 'TextureTransform',
    'IndexedFaceSet', 'IndexedTriangleSet', 'TriangleSet', 'LineSet', 'IndexedLineSet',
    'Box', 'Sphere', 'Cone', 'Cylinder', 'Rectangle2D', 'Extrusion', 'Text', 'FontStyle', 'ColorRGBA', 'LineProperties',
    'Coordinate', 'TextureCoordinate', 'Normal',
    'WorldInfo', 'NavigationInfo', 'Background', 'Fog', 'AudioClip', 'Sound', 'LoadSensor',
    'ParticleSystem', 'VolumeEmitter', 'PointEmitter', 'ConeEmitter', 'SurfaceEmitter', 'PolylineEmitter', 'ExplosionEmitter',
    'ForcePhysicsModel', 'WindPhysicsModel', 'BoundedPhysicsModel',
    'Switch', 'HAnimMotion', 'TouchSensor', 'ProximitySensor', 'HAnimDisplacer',
    'LayerSet', 'Layer',
    'Viewpoint', 'Inline', 'InlineGeometry',
    'DirectionalLight', 'PointLight', 'SpotLight',
    'CylinderSensor', 'PlaneSensor', 'StringSensor', 'Script', 'TimeSensor', 'PositionInterpolator', 'OrientationInterpolator', 'SquadOrientationInterpolator', 'ScalarInterpolator', 'CoordinateInterpolator', 'PositionInterpolator2D', 'IntegerSequencer',
    'BooleanFilter', 'BooleanSequencer', 'BooleanToggle', 'TimeTrigger',
    'MetadataSet', 'MetadataString', 'MetadataInteger', 'MetadataFloat', 'MetadataDouble', 'MetadataBoolean',
    'ProtoDeclare', 'ExternProtoDeclare', 'ProtoInterface', 'ProtoBody', 'ProtoInstance', 'field', 'fieldValue', 'IS', 'connect',
    'ROUTE', 'IMPORT', 'EXPORT',
}
SHAPE_CONSUMED_TAGS = {
    'Appearance', 'Material', 'ImageTexture', 'PixelTexture', 'TextureTransform', 'FontStyle',
    'IndexedFaceSet', 'IndexedTriangleSet', 'TriangleSet', 'LineSet', 'IndexedLineSet',
    'Box', 'Sphere', 'Cone', 'Cylinder', 'Rectangle2D', 'Extrusion', 'Text', 'ColorRGBA', 'LineProperties',
    'Coordinate', 'TextureCoordinate', 'Normal', 'InlineGeometry', 'HAnimDisplacer',
    'MetadataSet', 'MetadataString', 'MetadataInteger', 'MetadataFloat', 'MetadataDouble', 'MetadataBoolean',
    'IS', 'connect', 'field', 'fieldValue'
}

def _collect_visible_route_targets(root):
    targets = set()
    for el in root.iter():
        if el.tag != 'ROUTE': continue
        if (el.get('toField') or '').strip().lower() in ('visible', 'set_visible'):
            to_node = (el.get('toNode') or '').strip()
            if to_node: targets.add(to_node)
    return targets

def _x3d_attr_is_false(val):
    return val is not None and str(val).strip().lower() in ('false', '0')

def _should_skip_invisible(xml_node, scope):
    if xml_node is None or not _x3d_attr_is_false(xml_node.get('visible')): return False
    def_name = (xml_node.get('DEF') or '').strip()
    return not (def_name and def_name in getattr(scope, 'visible_route_targets', ()))

class Scope:
    def __init__(self, root, content, base, prefix, filename):
        self.root = root
        self.content = content
        self.base = base
        self.prefix = prefix
        self.filename = filename
        self.def_map = {el.get('DEF').strip(): el for el in root.iter() if el.get('DEF')}
        self.inline_children = {}
        self.export_map = {}
        # Keep ALL EXPORT declarations (including re-exports of IMPORTed child nodes)
        for exp in root.iter('EXPORT'):
            local_def = (exp.get('localDEF') or '').strip()
            exported_name = (exp.get('AS') or local_def).strip()
            if local_def and exported_name:
                self.export_map[exported_name] = local_def
        self.unit_scale = self._parse_unit_scale(root)
        self.visibility_limit = self._parse_visibility_limit(root)
        self.proto_map = {el.get('name'): el for el in root.iter('ProtoDeclare') if el.get('name')}
        self.extern_map = {el.get('name'): el for el in root.iter('ExternProtoDeclare') if el.get('name')}
        self.visible_route_targets = _collect_visible_route_targets(root)

    @staticmethod
    def _parse_unit_scale(root):
        head = root.find('head')
        if head is not None:
            for u in head.findall('unit'):
                if u.get('category') == 'length':
                    try:
                        return float(u.get('conversionFactor', '1.0'))
                    except (ValueError, TypeError): pass
        return 1.0

    @staticmethod
    def _parse_visibility_limit(root):
        zfar = 2000.0
        for ni in root.iter('NavigationInfo'):
            try:
                vl = float(ni.get('visibilityLimit', '0'))
                if vl > 0.0:
                    zfar = max(zfar, vl)
            except (ValueError, TypeError):
                pass
        return zfar

def _find_proto(proto_name, scope, ctx):
    if proto_name in scope.proto_map:
        decl = scope.proto_map[proto_name]
        ctx.proto_base.setdefault(id(decl), scope.base)
        return decl
    for s in ctx.scopes:
        if proto_name in s.proto_map:
            decl = s.proto_map[proto_name]
            ctx.proto_base.setdefault(id(decl), s.base)
            return decl
    for s in [scope] + [x for x in ctx.scopes if x is not scope]:
        ext = s.extern_map.get(proto_name)
        if ext is not None:
            res = _load_extern_proto(ext, s, ctx)
            if res:
                decl, base = res
                ctx.extern_proto_base[id(decl)] = base
                ctx.proto_base[id(decl)] = base
                return decl
    return None

class SkinGroup:
    def __init__(self, name, scope, skincoord_name):
        self.name = name
        self.scope = scope
        self.skincoord_name = skincoord_name
        self.inner_idx = None
        self.joint_skinning = {}
        self.meshes = []
        self.joint_displacers = []

class ConvertCtx:
    def __init__(self, gltf, bin_blob):
        self.gltf = gltf
        self.bin_blob = bin_blob
        self.mat_list = []
        self.image_cache = {}
        self.texture_cache = {}
        self.pixel_texture_cache = {}
        self.material_cache = {}
        self.geom_prim_cache = {}
        self.geom_mesh_cache = {}
        self.geom_skin_cache = {}
        self.text_mesh_cache = {}
        self.mesh_to_mtd = {}
        self.def_to_node_idx = {}
        self.def_to_emitter_idx = {}
        self.def_to_light_idx = {}
        self.clone_events = []
        self.clone_origin = {}
        self.clones_of = {}
        self.def_to_inline_wrapper = {}
        self.joint_name_to_node_idx = {}
        self.node_to_center = {}
        self.scopes = []
        self.skin_groups = []
        self.orphan_shapes = []
        self.mesh_to_node = {}
        self.mesh_to_nodes = {}
        self.def_to_shape_node = {}
        self.def_to_mesh = {}
        self.behavior = []
        self.units = []
        self.inlines = []
        self.import_report = []
        self.logic_warnings = []
        self.unhandled = {}
        self.load_stack = []
        self.extern_proto_cache = {}
        self.extern_proto_base = {}
        self.proto_base = {}
        self.used_prefixes = set()
        self.displacers = []
        self.node_to_morph_targets = {}
        self.proximity_sensors = []
        self.sensor_nodes = []
        self.layers = []
        self.layer_sets = []
        self.fogs = []
        self.inline_lights = []
        self.inline_extensions_used = []
        self.inline_extensions_required = []
        self.particle_anim_names = []
        self.hanim_motion_anims = []
        self.audio_data = []
        self.audio_data_cache = {}
        self.audio_sources = []
        self.audio_emitters = []
        self.global_audio_emitters = []
        self.audio_bindings = []
        self.audio_triggers = []
        self.invisible_skipped = 0
        self.bone_mode = False
        self.interactive_bones = []
        self.current_bone = None
        self.model_root_idx = None
        self.main_camera_node_idx = None
        self.director_cam_node_idx = None
        self.viewpoint_nodes = []
        self.vp_table = None
        self.shared_axes_mesh_idx = None
        self.shell_cache = {}
        self.scene_center = None
        self.camera_dist = None
        self.reset_anim_idx = None
        self.clear_anim_indices = []

        self.global_forward_routes = {}
        self.global_inverse_routes = {}
        self.proto_depth = 0
        self.proto_instances = 0

    def get_incoming_routes(self, target_el, field_names=None):
        routes = []
        target_id = id(target_el)
        target_def = target_el.get('DEF')

        check_fields = [None] if field_names is None else field_names
        for fld in check_fields:
            if fld is not None:
                routes.extend(self.global_inverse_routes.get((target_id, fld), []))
                if target_def:
                    routes.extend(self.global_inverse_routes.get((target_def, fld), []))
            else:
                for (t_key, _fld), src_list in self.global_inverse_routes.items():
                    if t_key in (target_id, target_def):
                        routes.extend(src_list)

        deduped = []
        seen = set()
        for src_node, src_field in routes:
            if isinstance(src_node, str):
                resolved = None
                for s in self.scopes:
                    if src_node in s.def_map:
                        resolved = s.def_map[src_node]
                        break
                if resolved is None:
                    continue
                src_node = resolved

            route_key = (id(src_node), src_field)
            if route_key not in seen:
                seen.add(route_key)
                deduped.append((src_node, src_field))
        return deduped

    def note_unhandled(self, tag, reason, scope, xml_node=None, example=None):
        rec = self.unhandled.setdefault(tag, {'count': 0, 'reasons': [], 'examples': []})
        rec['count'] += 1
        if reason not in rec['reasons']: rec['reasons'].append(reason)
        if example is None and xml_node is not None:
            example = f"{scope.filename}::{xml_node.get('DEF') or xml_node.get('USE') or '(unnamed)'}"
        if example and example not in rec['examples'] and len(rec['examples']) < 3:
            rec['examples'].append(example)

    def note_use(self, tag, scope, xml_node):
        if tag in ('HAnimJoint', 'HAnimSegment', 'HAnimSite') and xml_node.get('containerField') in ('joints', 'segments', 'sites', 'skeleton'):
            return
        reason = 'USE reference is NOT instanced (nothing is duplicated)'
        self.note_unhandled(f"{tag} (USE)", reason, scope, xml_node)

def tag_node_interactivity(node, selectable=None, hoverable=None, visible=None):
    if node.extensions is None: node.extensions = {}
    if selectable is not None: node.extensions["KHR_node_selectability"] = {"selectable": bool(selectable)}
    if hoverable is not None:  node.extensions["KHR_node_hoverability"] = {"hoverable": bool(hoverable)}
    if visible is not None:    node.extensions["KHR_node_visibility"] = {"visible": bool(visible)}

# ---------------------------------------------------------------------------
# Bone Mode Gizmos & Highlights
# ---------------------------------------------------------------------------

BONE_FILE_NAMES = {'pelvis.x3d', 'allbonesjohn.x3d', 'allbonescollection.x3d'}
HIGHLIGHT_SHELL_SCALE = 1.02
AXES_HALF_LENGTH = 0.08
FOCUS_MIN_SCALE, FOCUS_MAX_SCALE = 1.0, 12.0
FOCUS_FILL = 0.75

def _detect_bone_mode(main_path, root, override=None):
    if override is not None: return bool(override)
    env = os.environ.get('X3D_BONE_MODE', '').strip().lower()
    if env in ('1', 'true', 'yes', 'on'): return True
    if env in ('0', 'false', 'no', 'off'): return False
    if os.path.basename(main_path).lower() in BONE_FILE_NAMES: return True
    base, checked = _base_of(main_path), 0
    for el in root.iter():
        if el.get('DEF') == 'CenterOfRotationForJoint': return True
        if el.tag != 'Inline': continue
        if 'axesdisplay' in (el.get('url') or '').lower(): return True
        for u in parse_mfstring(el.get('url', '')):
            if checked >= 25: break
            fp = _resolve_ref(base, u.partition('#')[0])
            if _is_remote(fp) or _is_glb_ref(fp) or not os.path.isfile(fp): continue
            checked += 1
            try:
                head = _read_local_file(fp, limit=262144, truncate=True)
            except OSError: continue
            if b'CenterOfRotationForJoint' in head or b'AxesDisplay' in head: return True
            break
    return False

def _new_bone_rec(node_idx, name):
    return {"node_idx": node_idx, "name": name, "mesh_nodes": [], "highlight_nodes": [],
            "axes_nodes": [], "pickable": False, "focus_anim_idx": None, "return_anim_idx": None}

def _node_marks(node):
    ex = getattr(node, 'extras', None)
    return ex if isinstance(ex, dict) else {}

def _is_overlay(node):
    m = _node_marks(node)
    return 'x3d_highlight' in m or 'x3d_axes' in m or 'x3d_axes_gizmo' in m

def _get_or_create_material(ctx, name, mat):
    for i, m in enumerate(ctx.mat_list):
        if m.get("name") == name: return i
    ctx.mat_list.append(dict(mat, name=name))
    return len(ctx.mat_list) - 1

def get_or_create_highlight_material(ctx):
    return _get_or_create_material(ctx, "BoneHighlightMaterial", {
        "pbrMetallicRoughness": {"baseColorFactor": [0.2, 0.55, 1.0, 0.85], "metallicFactor": 0.0, "roughnessFactor": 0.3},
        "emissiveFactor": [0.45, 0.7, 1.0], "doubleSided": True, "alphaMode": "BLEND"})

def create_axes_mesh(ctx, half=AXES_HALF_LENGTH):
    gltf, blob = ctx.gltf, ctx.bin_blob
    pos = np.array([[-half, 0, 0], [half, 0, 0], [0, -half, 0], [0, half, 0], [0, 0, -half], [0, 0, half]], dtype=np.float32)
    col = np.array([[1, 0, 0, 1]] * 2 + [[0, 1, 0, 1]] * 2 + [[0, 0.35, 1, 1]] * 2, dtype=np.float32)
    idx = np.arange(6, dtype=np.uint16)
    mat_idx = _get_or_create_material(ctx, "AxesDisplayMaterial", {
        "pbrMetallicRoughness": {"baseColorFactor": [1, 1, 1, 1], "metallicFactor": 0.0, "roughnessFactor": 1.0},
        "emissiveFactor": [1.0, 1.0, 1.0]})
    gltf.meshes.append(Mesh(primitives=[{
        "attributes": {"POSITION": add_accessor(gltf, blob, pos, VEC3, FLOAT, target=ARRAY_BUFFER, add_min_max=True),
                       "COLOR_0":  add_accessor(gltf, blob, col, VEC4, FLOAT, target=ARRAY_BUFFER)},
        "indices": add_accessor(gltf, blob, idx, SCALAR, UNSIGNED_SHORT, target=ELEMENT_ARRAY_BUFFER, add_min_max=True),
        "material": mat_idx, "mode": 1}]))
    return len(gltf.meshes) - 1

def _add_axes_gizmo(ctx, scope, parent_idx):
    gltf = ctx.gltf
    if ctx.shared_axes_mesh_idx is None: ctx.shared_axes_mesh_idx = create_axes_mesh(ctx)
    idx = len(gltf.nodes)
    node = Node(name=f"{scope.prefix}AxesGizmo", mesh=ctx.shared_axes_mesh_idx, extras={"x3d_axes_gizmo": True})
    tag_node_interactivity(node, selectable=False, hoverable=False)
    gltf.nodes.append(node)
    if parent_idx is not None:
        p = gltf.nodes[parent_idx]
        if p.children is None: p.children = []
        p.children.append(idx)

def _prim_dict(p):
    return p if isinstance(p, dict) else to_plain(p)

def _get_highlight_shell(ctx, mesh_idx):
    if mesh_idx in ctx.shell_cache: return ctx.shell_cache[mesh_idx]
    gltf = ctx.gltf
    mat_idx = get_or_create_highlight_material(ctx)
    prims, lo, hi = [], None, None
    for p in gltf.meshes[mesh_idx].primitives or []:
        pd = _prim_dict(p)
        attrs = pd.get('attributes') or {}
        if pd.get('mode', 4) != 4 or 'POSITION' not in attrs: continue
        new_p = {"attributes": {k: v for k, v in attrs.items() if k in ('POSITION', 'NORMAL')}, "material": mat_idx}
        if pd.get('indices') is not None: new_p["indices"] = pd['indices']
        prims.append(new_p)
        acc = gltf.accessors[attrs['POSITION']]
        if acc.min and acc.max:
            mn, mx = np.asarray(acc.min, dtype=np.float64), np.asarray(acc.max, dtype=np.float64)
            lo = mn if lo is None else np.minimum(lo, mn)
            hi = mx if hi is None else np.maximum(hi, mx)
    if not prims:
        ctx.shell_cache[mesh_idx] = None
        return None
    center = ((lo + hi) * 0.5) if lo is not None else np.zeros(3)
    gltf.meshes.append(Mesh(primitives=prims))
    ctx.shell_cache[mesh_idx] = (len(gltf.meshes) - 1, center)
    return ctx.shell_cache[mesh_idx]

def _bone_register_shape(ctx, shape_idx, mesh_idx, attach, shape_name):
    gltf = ctx.gltf
    tag_node_interactivity(gltf.nodes[shape_idx], selectable=True, hoverable=True)
    shell = _get_highlight_shell(ctx, mesh_idx)
    if shell is None: return
    shell_mesh, c = shell
    k = HIGHLIGHT_SHELL_SCALE
    hl_idx = len(gltf.nodes)
    hl = Node(name=f"{shape_name}_Highlight", mesh=shell_mesh,
              translation=[float(v * (1.0 - k)) for v in c],
              scale=[0.0, 0.0, 0.0],
              extras={"x3d_highlight": {"on_scale": k}})
    tag_node_interactivity(hl, selectable=False, hoverable=False)
    gltf.nodes.append(hl)
    attach(hl_idx)

def _setup_bone_scene(ctx, main_scope, main_path):
    gltf = ctx.gltf
    u = main_scope.unit_scale
    container = Node(name="ModelContainer", children=[], scale=[u, u, u] if u != 1.0 else None)
    ctx.model_root_idx = len(gltf.nodes)
    gltf.nodes.append(container)
    gltf.nodes[0].children.append(ctx.model_root_idx)

    gltf.cameras.append(Camera(type="perspective", perspective=Perspective(yfov=0.785398, znear=0.01, zfar=100.0)))
    ctx.main_camera_node_idx = len(gltf.nodes)
    gltf.nodes.append(Node(name="MainSceneCamera", translation=[0.0, 0.95, 2.0], camera=len(gltf.cameras) - 1))
    gltf.nodes[0].children.append(ctx.main_camera_node_idx)

    inlines = [e for e in main_scope.content.iter('Inline') if 'axesdisplay' not in (e.get('url') or '').lower()]
    if inlines:
        traverse_x3d_node(main_scope.content, ctx.model_root_idx, ctx, main_scope, None)
        return

    label = os.path.splitext(os.path.basename(urllib.parse.urlparse(main_path).path if _is_remote(main_path) else main_path))[0] or "Model"
    wrapper_idx = len(gltf.nodes)
    wrapper = Node(name=label, children=[])
    tag_node_interactivity(wrapper, selectable=True, hoverable=True)
    gltf.nodes.append(wrapper)
    container.children.append(wrapper_idx)
    rec = _new_bone_rec(wrapper_idx, label)
    ctx.interactive_bones.append(rec)
    ctx.current_bone = rec
    try:
        traverse_x3d_node(main_scope.content, wrapper_idx, ctx, main_scope, None)
    finally:
        ctx.current_bone = None

def _node_mesh_bounds(gltf, node, world):
    lo = hi = None
    if node.mesh is None or not (0 <= node.mesh < len(gltf.meshes)): return None
    for p in gltf.meshes[node.mesh].primitives or []:
        attrs = _prim_dict(p).get('attributes') or {}
        pi = attrs.get('POSITION')
        if pi is None or pi >= len(gltf.accessors): continue
        acc = gltf.accessors[pi]
        if not acc.min or not acc.max: continue
        mn, mx = np.asarray(acc.min, dtype=np.float64), np.asarray(acc.max, dtype=np.float64)
        corners = np.array([[x, y, z, 1.0] for x in (mn[0], mx[0]) for y in (mn[1], mx[1]) for z in (mn[2], mx[2])])
        wc = (world @ corners.T).T[:, :3]
        lo = wc.min(axis=0) if lo is None else np.minimum(lo, wc.min(axis=0))
        hi = wc.max(axis=0) if hi is None else np.maximum(hi, wc.max(axis=0))
    return None if lo is None else (lo, hi)

def _meshes_world_bounds(gltf, node_idxs, worlds):
    lo = hi = None
    for ni in node_idxs:
        b = _node_mesh_bounds(gltf, gltf.nodes[ni], worlds[ni])
        if b is None: continue
        lo = b[0] if lo is None else np.minimum(lo, b[0])
        hi = b[1] if hi is None else np.maximum(hi, b[1])
    return None if lo is None else (lo, hi)

def _subtree_world_bounds(gltf, root_idx, worlds):
    found, stack = [], [root_idx]
    while stack:
        ni = stack.pop()
        node = gltf.nodes[ni]
        if _is_overlay(node): continue
        if node.mesh is not None: found.append(ni)
        stack.extend(node.children or [])
    return _meshes_world_bounds(gltf, found, worlds)

def _finalize_bone_pick_targets(ctx):
    gltf = ctx.gltf
    by_root = {b['node_idx']: b for b in ctx.interactive_bones}
    parent = {}
    for i, n in enumerate(gltf.nodes):
        for c in (n.children or []): parent[c] = i
    for b in ctx.interactive_bones:
        b['mesh_nodes'], b['highlight_nodes'], b['axes_nodes'] = [], [], []

    for i, n in enumerate(gltf.nodes):
        marks = _node_marks(n)
        under_axes, owner, cur = False, None, i
        while cur is not None:
            if cur != i and 'x3d_axes' in _node_marks(gltf.nodes[cur]): under_axes = True
            if cur in by_root: owner = by_root[cur]; break
            cur = parent.get(cur)
        if owner is None: continue
        if 'x3d_highlight' in marks:       owner['highlight_nodes'].append(i)
        elif 'x3d_axes' in marks:          owner['axes_nodes'].append(i)
        elif 'x3d_axes_gizmo' in marks:    continue
        elif n.mesh is not None and not under_axes: owner['mesh_nodes'].append(i)

    for b in ctx.interactive_bones:
        b['pickable'] = len(b['mesh_nodes']) > 0

def _place_bone_camera(ctx):
    gltf = ctx.gltf
    cam_node = gltf.nodes[ctx.main_camera_node_idx]
    persp = gltf.cameras[cam_node.camera].perspective
    worlds = _world_matrices(gltf)
    b = _subtree_world_bounds(gltf, ctx.model_root_idx, worlds)
    if b is None:
        ctx.scene_center, ctx.camera_dist = np.array([0.0, 0.95, 0.0]), 2.0
        return
    lo, hi = b
    center, half = (lo + hi) * 0.5, (hi - lo) * 0.5
    t = math.tan(persp.yfov * 0.5)
    need_h = max(half[1], half[0] / 1.6)
    dist = max(need_h * 1.15 / t + half[2], 0.25)
    cam_node.translation = [float(center[0]), float(center[1]), float(center[2] + dist)]
    persp.zfar = float(max(100.0, dist * 50.0))
    ctx.scene_center, ctx.camera_dist = center, float(dist)

def generate_bone_focus_animations(ctx, duration=1.0):
    gltf, blob = ctx.gltf, ctx.bin_blob
    ctx.reset_anim_idx, ctx.clear_anim_indices = None, []
    bones = [b for b in ctx.interactive_bones if b.get('pickable')]
    if not bones or ctx.model_root_idx is None or ctx.camera_dist is None: return

    root_idx = ctx.model_root_idx
    root = gltf.nodes[root_idx]
    home_t = np.asarray(root.translation or [0.0, 0.0, 0.0], dtype=np.float64)
    home_s = np.asarray(root.scale or [1.0, 1.0, 1.0], dtype=np.float64)
    worlds = _world_matrices(gltf)

    fov = gltf.cameras[gltf.nodes[ctx.main_camera_node_idx].camera].perspective.yfov
    visible_h = 2.0 * ctx.camera_dist * math.tan(fov * 0.5)
    target_size = FOCUS_FILL * visible_h
    target_point = np.asarray(ctx.scene_center, dtype=np.float64) + np.array([0.0, 0.0, 0.06 * ctx.camera_dist])

    t_acc = add_accessor(gltf, blob, np.array([0.0, duration], dtype=np.float32), SCALAR, FLOAT, target=None, add_min_max=True)
    acc_cache = {}
    def vec2(a, b):
        key = tuple(round(float(v), 9) for v in list(a) + list(b))
        if key not in acc_cache:
            acc_cache[key] = add_accessor(gltf, blob, np.asarray([a, b], dtype=np.float32), VEC3, FLOAT, target=None)
        return acc_cache[key]

    names = set(a.name for a in gltf.animations)
    def make_anim(name, specs):
        base, n = name, 2
        while name in names: name = f"{base}_{n}"; n += 1
        names.add(name)
        samplers, sampler_of, channels = [], {}, []
        for node_idx, path, out_acc in specs:
            if out_acc not in sampler_of:
                sampler_of[out_acc] = len(samplers)
                samplers.append(AnimationSampler(input=t_acc, output=out_acc, interpolation="LINEAR"))
            channels.append(AnimationChannel(sampler=sampler_of[out_acc],
                                             target=AnimationChannelTarget(node=node_idx, path=path)))
        anim = Animation(name=name, samplers=samplers, channels=channels)
        anim.extras = {"duration": float(duration)}
        gltf.animations.append(anim)
        return len(gltf.animations) - 1

    ctx.reset_anim_idx = make_anim("Anim_Reset_Home", [
        (root_idx, "translation", vec2(home_t, home_t)),
        (root_idx, "scale",       vec2(home_s, home_s))])

    zero = [0.0, 0.0, 0.0]
    overlays = [n for b in bones for n in b['highlight_nodes'] + b['axes_nodes']]
    for ci in range(0, len(overlays), 64):
        chunk = overlays[ci:ci + 64]
        ctx.clear_anim_indices.append(make_anim(f"Anim_ClearHighlights_{ci // 64}",
                                                [(n, "scale", vec2(zero, zero)) for n in chunk]))

    def on_scale(node_idx):
        m = _node_marks(gltf.nodes[node_idx])
        if 'x3d_highlight' in m:
            k = float(m['x3d_highlight'].get('on_scale', HIGHLIGHT_SHELL_SCALE)); return [k, k, k]
        return [float(v) for v in m['x3d_axes'].get('on_scale', [1.0, 1.0, 1.0])]

    for b in bones:
        bounds = _meshes_world_bounds(gltf, b['mesh_nodes'], worlds)
        if bounds is None: continue
        lo, hi = bounds
        center, extent = (lo + hi) * 0.5, float(np.max(hi - lo))
        f = float(np.clip(target_size / extent, FOCUS_MIN_SCALE, FOCUS_MAX_SCALE)) if extent > 1e-9 else 1.0
        pose_t = target_point - f * (center - home_t)
        pose_s = home_s * f
        overlay_nodes = b['highlight_nodes'] + b['axes_nodes']

        focus = [(root_idx, "translation", vec2(home_t, pose_t)), (root_idx, "scale", vec2(home_s, pose_s))]
        back  = [(root_idx, "translation", vec2(pose_t, home_t)), (root_idx, "scale", vec2(pose_s, home_s))]
        for n in overlay_nodes:
            on = on_scale(n)
            focus.append((n, "scale", vec2(on, on)))
            back.append((n, "scale", vec2(on, zero)))
        b['focus_anim_idx'] = make_anim(f"Anim_Focus_{b['name']}", focus)
        b['return_anim_idx'] = make_anim(f"Anim_Return_{b['name']}", back)

# ---------------------------------------------------------------------------
# GLB Inline Merger
# ---------------------------------------------------------------------------

def _remap_glb_material(mat, tex_base):
    m = copy.deepcopy(mat)
    if tex_base == 0:
        return m
    def walk(obj):
        if isinstance(obj, dict):
            for k, v in obj.items():
                if isinstance(v, dict):
                    if (k.endswith('Texture') or k == 'texture') and isinstance(v.get('index'), int):
                        v['index'] += tex_base
                    walk(v)
                elif isinstance(v, list):
                    for item in v:
                        walk(item)
        elif isinstance(obj, list):
            for item in obj:
                walk(item)
    walk(m)
    return m

def _remap_anim_pointer(ptr, node_base, mat_base, cam_base, mesh_base, skin_base,
                        audio_base=0, source_base=0, emitter_base=0):
    bases = {
        'nodes': node_base,
        'materials': mat_base,
        'cameras': cam_base,
        'meshes': mesh_base,
        'skins': skin_base,
    }
    def repl(m):
        kind, idx = m.group(1), int(m.group(2))
        return f"/{kind}/{idx + bases[kind]}"
    out = re.sub(r'^/(nodes|materials|cameras|meshes|skins)/(\d+)', repl, ptr)
    audio_bases = {
        'audio': audio_base,
        'sources': source_base,
        'emitters': emitter_base,
    }
    def repl_audio(m):
        kind, idx = m.group(1), int(m.group(2))
        return f"/extensions/KHR_audio_emitter/{kind}/{idx + audio_bases[kind]}"
    return re.sub(r'^/extensions/KHR_audio_emitter/(audio|sources|emitters)/(\d+)', repl_audio, out)

def _merge_glb_into_ctx(src_gltf, src_bin, target, frag, wrapper_idx, ctx, scope):
    gltf = ctx.gltf
    target_base = _base_of(target) if not target.lower().startswith('data:') else scope.base

    buf_offsets = {}
    for b_i, buf in enumerate(src_gltf.get('buffers', [])):
        if b_i == 0 and not buf.get('uri'):
            if src_bin:
                off, _ = append_to_buffer(ctx.bin_blob, src_bin)
                buf_offsets[0] = off
            else:
                buf_offsets[0] = len(ctx.bin_blob)
        elif buf.get('uri'):
            b_data = _load_uri_bytes(buf['uri'], target_base)
            if b_data is not None:
                off, _ = append_to_buffer(ctx.bin_blob, b_data)
                buf_offsets[b_i] = off
    if 0 not in buf_offsets and src_bin:
        off, _ = append_to_buffer(ctx.bin_blob, src_bin)
        buf_offsets[0] = off

    bv_base = len(gltf.bufferViews)
    for bv in src_gltf.get('bufferViews', []):
        b_off = buf_offsets.get(bv.get('buffer', 0), 0)
        gltf.bufferViews.append(BufferView(
            buffer=0,
            byteOffset=b_off + int(bv.get('byteOffset', 0)),
            byteLength=int(bv['byteLength']),
            byteStride=bv.get('byteStride'),
            target=bv.get('target'),
            name=bv.get('name'),
            extensions=copy.deepcopy(bv.get('extensions')),
            extras=copy.deepcopy(bv.get('extras'))
        ))

    acc_base = len(gltf.accessors)
    for acc in src_gltf.get('accessors', []):
        bv_idx = acc.get('bufferView')
        new_bv = (bv_base + bv_idx) if bv_idx is not None else None
        sparse = None
        if acc.get('sparse'):
            sparse = copy.deepcopy(acc['sparse'])
            if isinstance(sparse.get('indices'), dict) and sparse['indices'].get('bufferView') is not None:
                sparse['indices']['bufferView'] += bv_base
            if isinstance(sparse.get('values'), dict) and sparse['values'].get('bufferView') is not None:
                sparse['values']['bufferView'] += bv_base
        gltf.accessors.append(Accessor(
            bufferView=new_bv,
            byteOffset=acc.get('byteOffset'),
            componentType=acc['componentType'],
            normalized=acc.get('normalized'),
            count=acc['count'],
            type=acc['type'],
            max=copy.deepcopy(acc.get('max')),
            min=copy.deepcopy(acc.get('min')),
            sparse=sparse,
            name=acc.get('name'),
            extensions=copy.deepcopy(acc.get('extensions')),
            extras=copy.deepcopy(acc.get('extras'))
        ))

    if gltf.samplers is None:
        gltf.samplers = []
    sampler_base = len(gltf.samplers)
    for smp in src_gltf.get('samplers', []):
        gltf.samplers.append(Sampler(
            magFilter=smp.get('magFilter'),
            minFilter=smp.get('minFilter'),
            wrapS=smp.get('wrapS', 10497),
            wrapT=smp.get('wrapT', 10497),
            extensions=copy.deepcopy(smp.get('extensions')),
            extras=copy.deepcopy(smp.get('extras'))
        ))

    img_base = len(gltf.images)
    for img in src_gltf.get('images', []):
        img_bv = img.get('bufferView')
        new_img_bv = (bv_base + img_bv) if img_bv is not None else None
        img_mime = img.get('mimeType')
        if new_img_bv is None and img.get('uri'):
            uri = img['uri']
            raw_img = _load_uri_bytes(uri, target_base)
            sniffed = _sniff_image_mime(raw_img)
            if sniffed is None:
                print(f"  WARNING: inlined GLB image {uri[:60]!r} is missing or not a PNG/JPEG/WebP/KTX2 image; using placeholder")
                raw_img, sniffed = _PLACEHOLDER_PNG, 'image/png'
            off, length = append_to_buffer(ctx.bin_blob, raw_img)
            gltf.bufferViews.append(BufferView(buffer=0, byteOffset=off, byteLength=length))
            new_img_bv = len(gltf.bufferViews) - 1
            img_mime = sniffed
        gltf.images.append(Image(
            bufferView=new_img_bv,
            mimeType=img_mime,
            uri=None if new_img_bv is not None else img.get('uri'),
            name=img.get('name'),
            extensions=copy.deepcopy(img.get('extensions')),
            extras=copy.deepcopy(img.get('extras'))
        ))

    tex_base = len(gltf.textures)
    for tex in src_gltf.get('textures', []):
        src_i = tex.get('source')
        smp_i = tex.get('sampler')
        gltf.textures.append(Texture(
            source=(img_base + src_i) if src_i is not None else None,
            sampler=(sampler_base + smp_i) if smp_i is not None else None,
            name=tex.get('name'),
            extensions=copy.deepcopy(tex.get('extensions')),
            extras=copy.deepcopy(tex.get('extras'))
        ))

    mat_base = len(ctx.mat_list)
    for mat in src_gltf.get('materials', []):
        ctx.mat_list.append(_remap_glb_material(mat, tex_base))

    cam_base = len(gltf.cameras)
    for cam in src_gltf.get('cameras', []):
        ctype = cam.get('type', 'perspective')
        persp = ortho = None
        if ctype == 'perspective' and cam.get('perspective'):
            pd = cam['perspective']
            persp = Perspective(
                aspectRatio=pd.get('aspectRatio'),
                yfov=pd.get('yfov', 0.785398),
                zfar=pd.get('zfar'),
                znear=pd.get('znear', 0.01),
                extensions=copy.deepcopy(pd.get('extensions')),
                extras=copy.deepcopy(pd.get('extras'))
            )
        elif ctype == 'orthographic' and cam.get('orthographic'):
            od = cam['orthographic']
            ortho = Orthographic(
                xmag=od.get('xmag', 1.0),
                ymag=od.get('ymag', 1.0),
                zfar=od.get('zfar', 100.0),
                znear=od.get('znear', 0.01),
                extensions=copy.deepcopy(od.get('extensions')),
                extras=copy.deepcopy(od.get('extras'))
            )
        gltf.cameras.append(Camera(
            type=ctype,
            perspective=persp,
            orthographic=ortho,
            name=cam.get('name'),
            extensions=copy.deepcopy(cam.get('extensions')),
            extras=copy.deepcopy(cam.get('extras'))
        ))

    mesh_base = len(gltf.meshes)
    for m in src_gltf.get('meshes', []):
        new_prims = []
        for p in m.get('primitives', []):
            np_dict = copy.deepcopy(p)
            if isinstance(np_dict.get('attributes'), dict):
                np_dict['attributes'] = {k: v + acc_base for k, v in np_dict['attributes'].items()}
            if np_dict.get('indices') is not None:
                np_dict['indices'] += acc_base
            if np_dict.get('material') is not None:
                np_dict['material'] += mat_base
            if np_dict.get('targets'):
                np_dict['targets'] = [
                    {tk: tv + acc_base for tk, tv in t.items()} for t in np_dict['targets']
                ]
            draco = (np_dict.get('extensions') or {}).get('KHR_draco_mesh_compression')
            if isinstance(draco, dict) and draco.get('bufferView') is not None:
                draco['bufferView'] += bv_base
            new_prims.append(np_dict)
        gltf.meshes.append(Mesh(
            primitives=new_prims,
            weights=copy.deepcopy(m.get('weights')),
            name=m.get('name'),
            extensions=copy.deepcopy(m.get('extensions')),
            extras=copy.deepcopy(m.get('extras'))
        ))

    light_base = len(ctx.inline_lights)
    src_lights = (src_gltf.get('extensions') or {}).get('KHR_lights_punctual', {}).get('lights', [])
    for lt in src_lights:
        ctx.inline_lights.append(copy.deepcopy(lt))

    audio_base = len(ctx.audio_data)
    source_base = len(ctx.audio_sources)
    emitter_base = len(ctx.audio_emitters)
    src_khr_audio = (src_gltf.get('extensions') or {}).get('KHR_audio_emitter', {})
    for ad in src_khr_audio.get('audio', []):
        a_copy = copy.deepcopy(ad)
        if a_copy.get('bufferView') is not None:
            a_copy['bufferView'] += bv_base
        ctx.audio_data.append(a_copy)
    for src_a in src_khr_audio.get('sources', []):
        s_copy = copy.deepcopy(src_a)
        if s_copy.get('audio') is not None:
            s_copy['audio'] += audio_base
        ctx.audio_sources.append(s_copy)
    for em in src_khr_audio.get('emitters', []):
        e_copy = copy.deepcopy(em)
        if isinstance(e_copy.get('sources'), list):
            e_copy['sources'] = [source_base + idx for idx in e_copy['sources']]
        ctx.audio_emitters.append(e_copy)
    for sc_src in (src_gltf.get('scenes') or []):
        sc_audio = (sc_src.get('extensions') or {}).get('KHR_audio_emitter', {})
        for em_idx in sc_audio.get('emitters', []):
            ctx.global_audio_emitters.append(emitter_base + em_idx)

    src_nodes = src_gltf.get('nodes', [])
    node_base = len(gltf.nodes)
    skin_base = len(gltf.skins)

    for rel_i, n in enumerate(src_nodes):
        exts = copy.deepcopy(n.get('extensions'))
        if isinstance(exts, dict) and isinstance(exts.get('KHR_lights_punctual'), dict):
            if exts['KHR_lights_punctual'].get('light') is not None:
                exts['KHR_lights_punctual']['light'] += light_base
        if isinstance(exts, dict) and isinstance(exts.get('KHR_audio_emitter'), dict):
            if exts['KHR_audio_emitter'].get('emitter') is not None:
                exts['KHR_audio_emitter']['emitter'] += emitter_base
            if isinstance(exts['KHR_audio_emitter'].get('emitters'), list):
                exts['KHR_audio_emitter']['emitters'] = [emitter_base + idx for idx in exts['KHR_audio_emitter']['emitters']]

        new_node = Node(
            name=n.get('name'),
            translation=list(n['translation']) if n.get('translation') is not None else None,
            rotation=list(n['rotation']) if n.get('rotation') is not None else None,
            scale=list(n['scale']) if n.get('scale') is not None else None,
            matrix=list(n['matrix']) if n.get('matrix') is not None else None,
            mesh=(mesh_base + n['mesh']) if n.get('mesh') is not None else None,
            skin=(skin_base + n['skin']) if n.get('skin') is not None else None,
            camera=(cam_base + n['camera']) if n.get('camera') is not None else None,
            children=[node_base + c for c in (n.get('children') or [])],
            extensions=exts,
            extras=copy.deepcopy(n.get('extras'))
        )
        new_idx = len(gltf.nodes)
        gltf.nodes.append(new_node)
        if new_node.mesh is not None:
            ctx.mesh_to_node.setdefault(new_node.mesh, new_idx)
            ctx.mesh_to_nodes.setdefault(new_node.mesh, []).append(new_idx)

    for sk in src_gltf.get('skins', []):
        gltf.skins.append(Skin(
            inverseBindMatrices=(acc_base + sk['inverseBindMatrices']) if sk.get('inverseBindMatrices') is not None else None,
            skeleton=(node_base + sk['skeleton']) if sk.get('skeleton') is not None else None,
            joints=[node_base + j for j in (sk.get('joints') or [])],
            name=sk.get('name'),
            extensions=copy.deepcopy(sk.get('extensions')),
            extras=copy.deepcopy(sk.get('extras'))
        ))

    for a_i, a in enumerate(src_gltf.get('animations', [])):
        new_samplers = []
        max_dur = 0.0
        for s in a.get('samplers', []):
            in_acc = acc_base + s['input']
            out_acc = acc_base + s['output']
            if 0 <= in_acc < len(gltf.accessors) and gltf.accessors[in_acc].max:
                max_dur = max(max_dur, float(gltf.accessors[in_acc].max[0]))
            new_samplers.append(AnimationSampler(
                input=in_acc,
                output=out_acc,
                interpolation=s.get('interpolation', 'LINEAR'),
                extensions=copy.deepcopy(s.get('extensions')),
                extras=copy.deepcopy(s.get('extras'))
            ))
        new_channels = []
        for c in a.get('channels', []):
            tgt = c.get('target', {})
            tgt_node = (node_base + tgt['node']) if tgt.get('node') is not None else None
            tgt_ext = copy.deepcopy(tgt.get('extensions'))
            if isinstance(tgt_ext, dict) and isinstance(tgt_ext.get('KHR_animation_pointer'), dict):
                ptr = tgt_ext['KHR_animation_pointer'].get('pointer')
                if isinstance(ptr, str):
                    tgt_ext['KHR_animation_pointer']['pointer'] = _remap_anim_pointer(
                        ptr, node_base, mat_base, cam_base, mesh_base, skin_base,
                        audio_base, source_base, emitter_base
                    )
            new_channels.append(AnimationChannel(
                sampler=c['sampler'],
                target=AnimationChannelTarget(
                    node=tgt_node,
                    path=tgt.get('path'),
                    extensions=tgt_ext,
                    extras=copy.deepcopy(tgt.get('extras'))
                ),
                extensions=copy.deepcopy(c.get('extensions')),
                extras=copy.deepcopy(c.get('extras'))
            ))
        anim_extras = copy.deepcopy(a.get('extras')) or {}
        if 'duration' not in anim_extras:
            anim_extras['duration'] = max_dur if max_dur > 0.0 else 1.0
        gltf.animations.append(Animation(
            name=a.get('name') or f"InlineGLB_Anim_{a_i}",
            samplers=new_samplers,
            channels=new_channels,
            extensions=copy.deepcopy(a.get('extensions')),
            extras=anim_extras
        ))

    root_indices = []
    if frag:
        root_indices = [i for i, n in enumerate(src_nodes) if n.get('name') == frag]
    if not root_indices:
        scenes = src_gltf.get('scenes') or []
        if scenes:
            s_idx = src_gltf.get('scene', 0)
            s_idx = s_idx if isinstance(s_idx, int) and 0 <= s_idx < len(scenes) else 0
            root_indices = list(scenes[s_idx].get('nodes') or [])
        else:
            referenced = {c for n in src_nodes for c in (n.get('children') or [])}
            root_indices = [i for i in range(len(src_nodes)) if i not in referenced]

    w_node = gltf.nodes[wrapper_idx]
    if w_node.children is None:
        w_node.children = []
    for ri in root_indices:
        if 0 <= ri < len(src_nodes):
            w_node.children.append(node_base + ri)

    for ext in src_gltf.get('extensionsUsed', []):
        if ext not in ctx.inline_extensions_used:
            ctx.inline_extensions_used.append(ext)
    for ext in src_gltf.get('extensionsRequired', []):
        if ext not in ctx.inline_extensions_required:
            ctx.inline_extensions_required.append(ext)

    if ctx.bone_mode and ctx.current_bone is not None:
        parent_map = {}
        for ni in range(node_base, len(gltf.nodes)):
            for c_idx in (gltf.nodes[ni].children or []):
                parent_map[c_idx] = ni
        for ni in range(node_base, len(gltf.nodes)):
            nd = gltf.nodes[ni]
            if nd.mesh is not None:
                p_idx = parent_map.get(ni, wrapper_idx)
                def _attach_hl(hl_idx, _p=p_idx):
                    pn = gltf.nodes[_p]
                    if pn.children is None: pn.children = []
                    pn.children.append(hl_idx)
                _bone_register_shape(ctx, ni, nd.mesh, _attach_hl, nd.name or f"GLBNode_{ni}")

# ---------------------------------------------------------------------------
# DOM Traversal & Cloning
# ---------------------------------------------------------------------------

def _clone_gltf_subtree(gltf, source_idx, name_suffix="__USE", ctx=None):
    event = {}
    def copy_node(idx):
        if len(gltf.nodes) >= MAX_GLTF_NODES:
            raise ValueError(f"Scene exceeds {MAX_GLTF_NODES:,} nodes (USE/clone expansion limit; X3D_MAX_NODES)")
        s = gltf.nodes[idx]
        n = Node(
            name=(s.name or f"Node_{idx}") + name_suffix,
            translation=list(s.translation) if s.translation is not None else None,
            rotation=list(s.rotation) if s.rotation is not None else None,
            scale=list(s.scale) if s.scale is not None else None,
            matrix=list(s.matrix) if s.matrix is not None else None,
            mesh=s.mesh,
            skin=s.skin,
            camera=s.camera,
            children=[]
        )
        s_weights = getattr(s, 'weights', None)
        if s_weights is not None: n.weights = list(s_weights)
        if s.extras is not None: n.extras = copy.deepcopy(s.extras)
        if s.extensions is not None: n.extensions = copy.deepcopy(s.extensions)

        new_idx = len(gltf.nodes)
        gltf.nodes.append(n)
        event[idx] = new_idx
        for child in (s.children or []):
            n.children.append(copy_node(child))
        return new_idx
    root_clone = copy_node(source_idx)
    if ctx is not None:
        ctx.clone_events.append(event)
        for src, new in event.items():
            origin = ctx.clone_origin.get(src, src)
            ctx.clone_origin[new] = origin
            ctx.clones_of.setdefault(origin, []).append(new)
    return root_clone

def _preserve_behavior(ctx, scope, xml_node, kind=None):
    rec = {
        "file": scope.filename, "prefix": scope.prefix, "type": xml_node.tag,
        "DEF": xml_node.get("DEF"), "USE": xml_node.get("USE"),
        "attributes": dict(xml_node.attrib),
        "children": [{"type": ch.tag, "DEF": ch.get("DEF"), "USE": ch.get("USE"), "attributes": dict(ch.attrib)} for ch in xml_node]
    }
    if kind: rec["kind"] = kind
    ctx.behavior.append(rec)

def _shape_children_consumed(el):
    return el.tag in SHAPE_CONSUMED_TAGS or el.tag in {'ColorRGBA', 'Color', 'LineProperties'}

def _handle_inline(xml_node, parent_idx, ctx, scope, current_displacers):
    gltf = ctx.gltf
    src = xml_node
    use = xml_node.get('USE')
    if use: src = scope.def_map.get(use)
    def_name = src.get('DEF') if src is not None else None
    label = def_name or use or f"Inline{len(ctx.inlines) + 1}"
    urls = parse_mfstring(src.get('url', '')) if src is not None else []

    rec = {'name': f"{scope.prefix}{use} [USE]" if use else f"{scope.prefix}{label}", 'in_file': scope.filename, 'urls': urls,
           'status': None, 'detail': '', 'file': None, 'nodes': 0, 'meshes': 0}
    ctx.inlines.append(rec)

    def finish(status, detail=''):
        rec['status'], rec['detail'] = status, detail
        extra = f"  [+{rec['nodes']} nodes, +{rec['meshes']} meshes]" if status == 'LOADED' else ''
        shown = ' | '.join(urls) if urls else '(none)'
        print(f"  INLINE {rec['name']:<28} {status:<8} url={shown}{(' -> ' + rec['file']) if rec['file'] else ''}{extra}"
              f"{(' : ' + detail) if detail else ''}")

    if (use and not ctx.bone_mode and src is not None and src.tag in ('Inline', 'InlineGeometry')
            and (scope.prefix + use) in ctx.def_to_inline_wrapper):
        clone_idx = _clone_gltf_subtree(gltf, ctx.def_to_inline_wrapper[scope.prefix + use], ctx=ctx)
        if parent_idx is not None:
            p = gltf.nodes[parent_idx]
            if p.children is None: p.children = []
            p.children.append(clone_idx)
        rec['nodes'] = 0
        return finish('LOADED', 'USE instanced from the DEF Inline already loaded (shared meshes; its animations follow every instance)')

    if src is None or src.tag not in ('Inline', 'InlineGeometry'):
        if use and (scope.prefix + use) in ctx.def_to_node_idx:
            clone_idx = _clone_gltf_subtree(gltf, ctx.def_to_node_idx[scope.prefix + use], ctx=ctx)
            if parent_idx is not None:
                p = gltf.nodes[parent_idx]
                if p.children is None: p.children = []
                p.children.append(clone_idx)
            return finish('LOADED', 'cloned existing DEF Inline (shared meshes/materials)')
        return finish('FAILED', f'USE="{use}" does not resolve to an Inline')
    if src.get('load', 'true').strip().lower() in ('false', '0'):
        return finish('SKIPPED', 'load="false"')
    if _should_skip_invisible(src, scope):
        ctx.invisible_skipped += 1
        return finish('SKIPPED', 'visible="false"')
    if not urls: return finish('FAILED', 'empty url field')
    if len(ctx.inlines) > MAX_INLINE_NODES: return finish('FAILED', f'Inline count limit ({MAX_INLINE_NODES}) exceeded')
    if ctx.bone_mode and src.tag == 'Inline' and any('axesdisplay' in u.lower() for u in urls):
        _add_axes_gizmo(ctx, scope, parent_idx)
        rec['nodes'] = 1
        return finish('LOADED', 'synthesized RGB axes gizmo')
    if len(ctx.load_stack) >= MAX_INLINE_DEPTH: return finish('FAILED', 'Nesting depth exceeded')

    tried = []
    res = None
    fallback = None
    source_iter = (_iter_inline_sources(urls, scope.base, ctx.load_stack, tried)
                   if src.tag == 'Inline' else
                   ({'kind': 'x3d', **item} for item in _iter_x3d_docs(urls, scope.base, ctx.load_stack, tried)))

    for item in source_iter:
        if item['kind'] == 'glb':
            res = item
            break
        frag, ext_root = item['frag'], item['root']
        if frag:
            content = next((e for e in ext_root.iter() if e.get('DEF') == frag), None)
            if content is None:
                tried.append((item['target'], f'#{frag} not found'))
                if fallback is None: fallback = item
                continue
        else:
            scene = ext_root.find('Scene')
            content = scene if scene is not None else ext_root
        res = {'kind': 'x3d', 'root': ext_root, 'content': content, 'target': item['target'], 'frag': frag, 'origin': item['origin']}
        break

    if res is None and fallback is not None:
        ext_root = fallback['root']
        scene = ext_root.find('Scene')
        res = {'kind': 'x3d', 'root': ext_root, 'content': scene if scene is not None else ext_root, 'target': fallback['target'], 'frag': None, 'origin': fallback['origin']}

    if res is None: return finish('FAILED', '; '.join(f"{u!r}: {why}" for u, why in tried))

    full_prefix, n = f"{scope.prefix}{label}/", 2
    while full_prefix in ctx.used_prefixes:
        full_prefix = f"{scope.prefix}{label}#{n}/"; n += 1
    ctx.used_prefixes.add(full_prefix)

    rec['file'] = res['target'] if len(res['target']) < 200 else res['target'][:197] + '...'
    rec['origin'] = res['origin']

    if res['kind'] == 'glb':
        wrapper_idx = len(gltf.nodes)
        gltf.nodes.append(Node(
            name=f"Inline_{full_prefix.rstrip('/')}",
            children=[],
            extras={"x3d_inline_url": urls, "x3d_inline_file": rec['file'], "x3d_inline_format": "glb"}
        ))
        if parent_idx is not None:
            p = gltf.nodes[parent_idx]
            if p.children is None: p.children = []
            p.children.append(wrapper_idx)
        if def_name:
            ctx.def_to_node_idx[scope.prefix + def_name] = wrapper_idx
            ctx.def_to_inline_wrapper[scope.prefix + def_name] = wrapper_idx

        bone_rec = None
        if ctx.bone_mode and src.tag == 'Inline':
            tag_node_interactivity(gltf.nodes[wrapper_idx], selectable=True, hoverable=True)
            bone_rec = _new_bone_rec(wrapper_idx, label)
            ctx.interactive_bones.append(bone_rec)

        n0, m0 = len(gltf.nodes), len(gltf.meshes)
        prev_bone = ctx.current_bone
        if bone_rec is not None: ctx.current_bone = bone_rec
        try:
            _merge_glb_into_ctx(res['gltf'], res['bin'], res['target'], res['frag'], wrapper_idx, ctx, scope)
        finally:
            ctx.current_bone = prev_bone
        rec['nodes'], rec['meshes'] = len(gltf.nodes) - n0, len(gltf.meshes) - m0
        return finish('LOADED', 'GLB asset merged')

    child = Scope(res['root'], res['content'], _base_of(res['target']), full_prefix, os.path.basename(urllib.parse.urlparse(res['target']).path if _is_remote(res['target']) else res['target'].split('?')[0]) or 'inline.x3d')
    ctx.scopes.append(child)
    populate_scope_routes(child, ctx)

    inline_key = (def_name or use or label).strip()
    scope.inline_children.setdefault(inline_key, child)
    if use: scope.inline_children.setdefault(use.strip(), child)
    if def_name: scope.inline_children.setdefault(def_name.strip(), child)

    wrapper_idx = len(gltf.nodes)
    scale_vec = [child.unit_scale, child.unit_scale, child.unit_scale] if child.unit_scale != 1.0 else None

    gltf.nodes.append(Node(
        name=f"Inline_{full_prefix.rstrip('/')}",
        scale=scale_vec,
        children=[],
        extras={"x3d_inline_url": urls, "x3d_inline_file": res['target']}
    ))
    if parent_idx is not None:
        p = gltf.nodes[parent_idx]
        if p.children is None: p.children = []
        p.children.append(wrapper_idx)

    if def_name:
        ctx.def_to_inline_wrapper[scope.prefix + def_name] = wrapper_idx

    bone_rec = None
    if ctx.bone_mode and src.tag == 'Inline':
        tag_node_interactivity(gltf.nodes[wrapper_idx], selectable=True, hoverable=True)
        if def_name:
            ctx.def_to_node_idx[scope.prefix + def_name] = wrapper_idx
        bone_rec = _new_bone_rec(wrapper_idx, label)
        ctx.interactive_bones.append(bone_rec)

    n0, m0 = len(gltf.nodes), len(gltf.meshes)
    prev_bone = ctx.current_bone
    if bone_rec is not None: ctx.current_bone = bone_rec
    ctx.load_stack.append(res['target'])
    try:
        traverse_x3d_node(child.content, wrapper_idx, ctx, child, None, current_displacers)
    finally:
        ctx.load_stack.pop()
        ctx.current_bone = prev_bone
    rec['nodes'], rec['meshes'] = len(gltf.nodes) - n0, len(gltf.meshes) - m0
    finish('LOADED')

def traverse_x3d_node(xml_node, parent_idx, ctx, scope, skin_group=None, current_displacers=None,
                      in_segment_or_site=False, in_skin_container=False, ignore_visible=False):
    gltf = ctx.gltf
    tag = xml_node.tag
    if len(gltf.nodes) >= MAX_GLTF_NODES:
        raise ValueError(f"Scene exceeds {MAX_GLTF_NODES:,} nodes (X3D_MAX_NODES)")
    if current_displacers is None:
        current_displacers = []

    def attach(child_idx):
        if parent_idx is not None:
            p = gltf.nodes[parent_idx]
            if p.children is None: p.children = []
            if child_idx not in p.children: p.children.append(child_idx)

    def _reuse_use_node():
        use_name = xml_node.get('USE')
        if not use_name:
            return False
        key = scope.prefix + use_name
        source_idx = ctx.def_to_node_idx.get(key)
        if source_idx is not None:
            clone_idx = _clone_gltf_subtree(gltf, source_idx, ctx=ctx)
            attach(clone_idx)
            return True
        source = _resolve_def_element(use_name, scope.def_map, ctx)
        if source is not None and source is not xml_node:
            traverse_x3d_node(source, parent_idx, ctx, scope, skin_group, current_displacers,
                              in_segment_or_site, in_skin_container, ignore_visible=True)
            return True
        ctx.note_use(tag, scope, xml_node)
        return True

    if not ignore_visible and _should_skip_invisible(xml_node, scope):
        ctx.invisible_skipped += 1
        return

    if tag.startswith('Metadata') and tag in ('MetadataSet', 'MetadataString', 'MetadataInteger', 'MetadataFloat', 'MetadataDouble', 'MetadataBoolean'):
        if parent_idx is not None and 0 <= parent_idx < len(gltf.nodes):
            p = gltf.nodes[parent_idx]
            if p.extras is None: p.extras = {}
            k, v = parse_metadata_node(xml_node)
            p.extras[k] = v
        return

    if tag in IGNORED_BEHAVIOUR_TAGS:
        _preserve_behavior(ctx, scope, xml_node, "behavior")
        return

    if tag == 'Sound':
        _handle_sound_node(xml_node, parent_idx, ctx, scope)
        return

    if tag == 'Fog':
        src_fog = xml_node
        if xml_node.get('USE'):
            src_fog = scope.def_map.get(xml_node.get('USE'), xml_node)
        color = (parse_array(src_fog.get('color', '1 1 1'), float, default=[1.0, 1.0, 1.0]) or [1.0, 1.0, 1.0])[:3]
        while len(color) < 3:
            color.append(1.0)
        fog_type = src_fog.get('fogType', 'LINEAR').strip().upper()
        vis_range = float(src_fog.get('visibilityRange', '0'))
        fog_def = xml_node.get('DEF')
        fog_idx = len(gltf.nodes)
        fog_name = scope.prefix + (fog_def or xml_node.get('USE') or f"Fog_{len(ctx.fogs)}")
        fog_data = {
            "name": fog_name,
            "color": [float(c) for c in color],
            "fogType": fog_type,
            "visibilityRange": vis_range
        }
        ctx.fogs.append(fog_data)
        gltf.nodes.append(Node(name=fog_name, extras={"x3d_fog": fog_data}))
        attach(fog_idx)
        if fog_def:
            ctx.def_to_node_idx[scope.prefix + fog_def] = fog_idx
            ctx.def_to_node_idx[fog_def] = fog_idx
        _preserve_behavior(ctx, scope, xml_node, "scene")
        return

    if tag == 'ParticleSystem':
        process_particle_system(xml_node, parent_idx, ctx, scope)
        return

    if tag in EMITTER_TAGS or tag in PHYSICS_MODEL_TAGS:
        _preserve_behavior(ctx, scope, xml_node, "particle")
        return

    if tag in ('CylinderSensor', 'PlaneSensor', 'StringSensor'):
        if _reuse_use_node(): return
        sensor_def = xml_node.get('DEF')
        sensor_idx = len(gltf.nodes)
        sensor_name = scope.prefix + (sensor_def or f'{tag}_{sensor_idx}')
        node = Node(name=sensor_name, children=[], extras=_sensor_extras(tag, xml_node))
        tag_node_interactivity(node, selectable=True)
        gltf.nodes.append(node)
        attach(sensor_idx)
        if sensor_def:
            ctx.def_to_node_idx[scope.prefix + sensor_def] = sensor_idx
            ctx.def_to_node_idx[sensor_def] = sensor_idx
        ctx.sensor_nodes.append({'type': tag, 'def': sensor_def, 'node_idx': sensor_idx,
                                 'parent_idx': parent_idx, 'attributes': dict(xml_node.attrib),
                                 'scope': scope.prefix})
        ctx.behavior.append({
            'type': tag, 'DEF': sensor_def, 'scope': scope.prefix,
            'attributes': dict(xml_node.attrib),
            'translation': 'runtime input adapter required'
        })
        return

    if tag == 'Script':
        if _reuse_use_node(): return
        script_def = xml_node.get('DEF')
        script_idx = len(gltf.nodes)
        script_name = scope.prefix + (script_def or f'Script_{script_idx}')
        script_meta = _x3d_script_metadata(xml_node)
        node = Node(name=script_name, children=[], extras={'x3d_script': script_meta})
        gltf.nodes.append(node)
        attach(script_idx)
        if script_def:
            ctx.def_to_node_idx[scope.prefix + script_def] = script_idx
            ctx.def_to_node_idx[script_def] = script_idx
        ctx.behavior.append({
            'type': 'Script', 'DEF': script_def, 'scope': scope.prefix,
            'translated': False,
            'reason': 'Script source and field declarations preserved; only statically mappable event logic is eligible for KHR_interactivity translation.',
            'fields': script_meta['fields']
        })
        return

    if tag == 'ProximitySensor':
        if _reuse_use_node(): return
        sensor_def = xml_node.get('DEF')
        enabled = xml_node.get('enabled', 'true').strip().lower() not in ('false', '0')
        center = parse_array(xml_node.get('center', '0 0 0'), default=[0.0, 0.0, 0.0]) or [0.0, 0.0, 0.0]
        size = parse_array(xml_node.get('size', '0 0 0'), default=[0.0, 0.0, 0.0]) or [0.0, 0.0, 0.0]

        sensor_idx = len(gltf.nodes)
        scale_val = [max(1e-6, float(s)) for s in size]
        sensor_name = scope.prefix + (sensor_def or f"ProximitySensor_{sensor_idx}")

        gltf.nodes.append(Node(
            name=sensor_name,
            translation=[float(x) for x in center],
            scale=scale_val,
            extras={"x3d_proximitySensor": {"size": size, "center": center, "enabled": enabled}}
        ))
        attach(sensor_idx)
        if sensor_def:
            ctx.def_to_node_idx[scope.prefix + sensor_def] = sensor_idx
            ctx.def_to_node_idx[sensor_def] = sensor_idx

        ctx.proximity_sensors.append({
            "def": scope.prefix + sensor_def if sensor_def else sensor_name,
            "node_idx": sensor_idx,
            "size": size,
            "center": center,
            "enabled": enabled,
            "scope": scope,
            "xml_node": xml_node
        })
        _preserve_behavior(ctx, scope, xml_node, "proximity_sensor")
        return

    if tag == 'LayerSet':
        if _reuse_use_node(): return
        order = parse_array(xml_node.get('order', ''), int)
        active_layer = int(xml_node.get('activeLayer', '0'))
        def_name = xml_node.get('DEF')
        layer_set_idx = len(gltf.nodes)
        layer_set_name = scope.prefix + (def_name or f"LayerSet_{layer_set_idx}")

        gltf.nodes.append(Node(
            name=layer_set_name,
            children=[],
            extras={"x3d_layerSet": {"order": order, "activeLayer": active_layer}}
        ))
        attach(layer_set_idx)
        if def_name:
            ctx.def_to_node_idx[scope.prefix + def_name] = layer_set_idx
            ctx.def_to_node_idx[def_name] = layer_set_idx

        ctx.layer_sets.append({
            "name": layer_set_name,
            "node_idx": layer_set_idx,
            "order": order,
            "activeLayer": active_layer
        })
        for child in xml_node:
            traverse_x3d_node(child, layer_set_idx, ctx, scope, skin_group, current_displacers,
                              in_segment_or_site, in_skin_container)
        return

    if tag == 'Layer':
        if _reuse_use_node(): return
        is_pickable = xml_node.get('isPickable', 'true').strip().lower() not in ('false', '0')
        def_name = xml_node.get('DEF')
        layer_idx = len(gltf.nodes)
        layer_name = scope.prefix + (def_name or f"Layer_{layer_idx}")

        layer_order_pos = len(ctx.layers)
        if ctx.layer_sets and ctx.layer_sets[-1].get('order'):
            orders = ctx.layer_sets[-1]['order']
            if layer_order_pos < len(orders):
                layer_order_pos = orders[layer_order_pos]

        layer_node = Node(
            name=layer_name,
            children=[],
            extras={
                "x3d_layer": {
                    "isPickable": is_pickable,
                    "order": layer_order_pos,
                    "name": layer_name
                },
                "renderingGroupId": layer_order_pos
            }
        )
        tag_node_interactivity(layer_node, selectable=is_pickable)
        gltf.nodes.append(layer_node)
        attach(layer_idx)
        if def_name:
            ctx.def_to_node_idx[scope.prefix + def_name] = layer_idx
            ctx.def_to_node_idx[def_name] = layer_idx

        ctx.layers.append({
            "name": layer_name,
            "node_idx": layer_idx,
            "isPickable": is_pickable,
            "order": layer_order_pos,
            "scope": scope
        })
        for child in xml_node:
            traverse_x3d_node(child, layer_idx, ctx, scope, skin_group, current_displacers,
                              in_segment_or_site, in_skin_container)
        return

    if tag == 'HAnimSegment':
        current_displacers = get_local_displacers(xml_node)

    if tag in ('ProtoDeclare', 'ExternProtoDeclare', 'ProtoInterface', 'ProtoBody', 'field', 'fieldValue', 'IS', 'connect'):
        _preserve_behavior(ctx, scope, xml_node, "prototype")
        return

    if tag in ('IntegerSequencer', 'BooleanSequencer', 'BooleanFilter', 'BooleanToggle', 'TimeTrigger'):
        kind = "sequencer" if 'Sequencer' in tag else ("trigger" if tag == 'TimeTrigger' else "filter")
        _preserve_behavior(ctx, scope, xml_node, kind)
        return

    if tag == 'ProtoInstance':
        use = xml_node.get('USE')
        if use:
            key = scope.prefix + use
            source_idx = ctx.def_to_node_idx.get(key)
            if source_idx is not None:
                clone_idx = _clone_gltf_subtree(gltf, source_idx, ctx=ctx)
                attach(clone_idx)
                return
            ctx.note_use(tag, scope, xml_node)
            return

        proto_name = xml_node.get('name')
        proto_decl = _find_proto(proto_name, scope, ctx)
        if proto_decl is None:
            ctx.note_unhandled(tag, f"ProtoDeclare '{proto_name}' not found", scope, xml_node)
            return

        proto_body = proto_decl.find('ProtoBody')
        if proto_body is None: return
        if ctx.proto_depth >= MAX_PROTO_DEPTH or ctx.proto_instances >= MAX_PROTO_INSTANCES:
            ctx.note_unhandled(tag, f"ProtoInstance '{proto_name}' skipped: recursion/instance limit reached", scope, xml_node)
            return
        ctx.proto_instances += 1

        body_clone = copy.deepcopy(proto_body)
        defining_base = ctx.extern_proto_base.get(id(proto_decl)) or ctx.proto_base.get(id(proto_decl))
        if defining_base is not None and (defining_base != scope.base or id(proto_decl) in ctx.extern_proto_base):
            _absolutize_urls(body_clone, defining_base)

        field_vals, field_nodes = {}, {}
        p_interface = proto_decl.find('ProtoInterface')
        if p_interface is not None:
            for f in p_interface.findall('field'):
                fname = f.get('name')
                if fname:
                    val = f.get('value')
                    if val is not None: field_vals[fname] = val
                    ch_list = [ch for ch in f if ch.tag not in ('IS', 'connect')]
                    if ch_list: field_nodes[fname] = ch_list

        for fv in xml_node.findall('fieldValue'):
            fname = fv.get('name')
            if fname:
                val = fv.get('value')
                if val is not None: field_vals[fname] = val
                ch_list = [ch for ch in fv if ch.tag not in ('IS', 'connect')]
                if ch_list: field_nodes[fname] = ch_list

        parent_map = {c: p for p in body_clone.iter() for c in p}
        for is_el in list(body_clone.iter('IS')):
            parent_el = parent_map.get(is_el)
            if parent_el is None: continue
            for conn in is_el.findall('connect'):
                node_field = conn.get('nodeField')
                proto_field = conn.get('protoField')
                if not node_field or not proto_field: continue
                if proto_field in field_vals: parent_el.set(node_field, field_vals[proto_field])
                if proto_field in field_nodes:
                    for nd in field_nodes[proto_field]: parent_el.append(copy.deepcopy(nd))
            try: parent_el.remove(is_el)
            except ValueError: pass

        inst_id = f"Inst_{id(body_clone)}_"
        proto_defs = {el.get('DEF').strip() for el in body_clone.iter() if el.get('DEF')}

        for el in body_clone.iter():
            d_name = el.get('DEF')
            if d_name:
                el.set('DEF', inst_id + d_name.strip())
            u_name = el.get('USE')
            if u_name and u_name.strip() in proto_defs:
                el.set('USE', inst_id + u_name.strip())

            if el.tag == 'IMPORT':
                i_def = (el.get('inlineDEF') or '').strip()
                if i_def and i_def in proto_defs:
                    el.set('inlineDEF', inst_id + i_def)
            elif el.tag == 'EXPORT':
                l_def = (el.get('localDEF') or '').strip()
                if l_def and l_def in proto_defs:
                    el.set('localDEF', inst_id + l_def)
            elif el.tag == 'ROUTE':
                fn = (el.get('fromNode') or '').strip()
                tn = (el.get('toNode') or '').strip()
                if fn and fn in proto_defs:
                    el.set('fromNode', inst_id + fn)
                if tn and tn in proto_defs:
                    el.set('toNode', inst_id + tn)

        proto_scope = Scope(body_clone, body_clone, defining_base or scope.base, scope.prefix,
                            f"{scope.filename}::Proto({proto_name})")
        proto_scope.def_map = {**scope.def_map, **proto_scope.def_map}
        proto_scope.unit_scale = scope.unit_scale
        proto_scope.visibility_limit = scope.visibility_limit
        proto_scope.visible_route_targets = _collect_visible_route_targets(body_clone) | scope.visible_route_targets
        ctx.scopes.append(proto_scope)
        populate_scope_routes(proto_scope, ctx)

        for el in body_clone.iter():
            if el.get('DEF'):
                scope.def_map[el.get('DEF').strip()] = el

        inst_def = xml_node.get('DEF')
        ctx.proto_depth += 1
        try:
            if inst_def:
                wrapper = ET.Element('Group', {'DEF': inst_def})
                for ch in body_clone: wrapper.append(ch)
                traverse_x3d_node(wrapper, parent_idx, ctx, proto_scope, skin_group, current_displacers,
                                  in_segment_or_site, in_skin_container)
            else:
                for ch in body_clone:
                    traverse_x3d_node(ch, parent_idx, ctx, proto_scope, skin_group, current_displacers,
                                      in_segment_or_site, in_skin_container)
        finally:
            ctx.proto_depth -= 1
        return

    if tag in ('Inline', 'InlineGeometry'):
        _handle_inline(xml_node, parent_idx, ctx, scope, current_displacers)
        return

    if tag == 'TouchSensor':
        sensor_def = xml_node.get('DEF')
        if parent_idx is not None and 0 <= parent_idx < len(gltf.nodes):
            tag_node_interactivity(gltf.nodes[parent_idx], selectable=True, hoverable=True)
            if sensor_def: ctx.def_to_node_idx[scope.prefix + sensor_def] = parent_idx
        _preserve_behavior(ctx, scope, xml_node, "sensor")
        return

    if tag == 'Viewpoint' and ctx.bone_mode and ctx.current_bone is not None:
        src_vp = _resolve_or(xml_node.get('USE'), scope.def_map, ctx, xml_node)
        wrapper = gltf.nodes[ctx.current_bone['node_idx']]
        if wrapper.extras is None: wrapper.extras = {}
        wrapper.extras.setdefault('x3d_viewpoints', []).append({
            'name': xml_node.get('DEF') or xml_node.get('description') or 'Viewpoint',
            'position': parse_array(xml_node.get('position', '0 0 10')) or [0.0, 0.0, 10.0],
            'orientation': parse_array(xml_node.get('orientation', '0 0 1 0')) or [0.0, 0.0, 1.0, 0.0]})
        return

    if tag == 'Viewpoint':
        src_vp = scope.def_map.get(xml_node.get('USE'), xml_node) if xml_node.get('USE') else xml_node
        cam_idx = len(gltf.cameras)
        zfar = float(getattr(scope, 'visibility_limit', 2000.0) or 2000.0)
        gltf.cameras.append(Camera(
            type="perspective",
            perspective=Perspective(
                yfov=float(src_vp.get('fieldOfView', '0.785398')),
                znear=0.1, zfar=zfar)
        ))
        node_idx = len(gltf.nodes)
        desc = src_vp.get('description', '')
        extras = {"x3d_description": desc} if desc else None
        gltf.nodes.append(Node(
            name=scope.prefix + (xml_node.get('DEF') or src_vp.get('DEF') or f"Viewpoint_{cam_idx}"),
            translation=parse_array(src_vp.get('position', '0 0 10')) or [0.0, 0.0, 10.0],
            rotation=axis_angle_to_quat(*(parse_array(src_vp.get('orientation', '0 0 1 0')) or [0.0, 0.0, 1.0, 0.0])),
            camera=cam_idx,
            extras=extras
        ))
        attach(node_idx)
        ctx.viewpoint_nodes.append(node_idx)
        if xml_node.get('DEF'): ctx.def_to_node_idx[scope.prefix + xml_node.get('DEF')] = node_idx
        return

    if tag == 'Switch':
        if _reuse_use_node(): return
        choice = int(xml_node.get('whichChoice', '-1'))
        children = list(xml_node)
        switch_idx = len(gltf.nodes)
        gltf.nodes.append(Node(name=scope.prefix + xml_node.get('DEF', f"Switch_{switch_idx}"), children=[]))
        attach(switch_idx)
        if xml_node.get('DEF'): ctx.def_to_node_idx[scope.prefix + xml_node.get('DEF')] = switch_idx

        for i, child_el in enumerate(children):
            c_idx = len(gltf.nodes)
            traverse_x3d_node(child_el, switch_idx, ctx, scope, skin_group, current_displacers,
                              in_segment_or_site, in_skin_container)
            if c_idx < len(gltf.nodes):
                is_active = (i == choice)
                tag_node_interactivity(gltf.nodes[c_idx], visible=is_active)
        _preserve_behavior(ctx, scope, xml_node, "switch")
        return

    if tag == 'Billboard':
        if _reuse_use_node(): return
        axis = parse_array(xml_node.get('axisOfRotation', '0 1 0'), default=[0.0, 1.0, 0.0]) or [0.0, 1.0, 0.0]
        b_idx = len(gltf.nodes)
        b_name = scope.prefix + xml_node.get('DEF', f"Billboard_{b_idx}")
        gltf.nodes.append(Node(
            name=b_name,
            children=[],
            extras={"x3d_billboard": {"axisOfRotation": axis}}
        ))
        attach(b_idx)
        if xml_node.get('DEF'): ctx.def_to_node_idx[scope.prefix + xml_node.get('DEF')] = b_idx
        for child in xml_node:
            traverse_x3d_node(child, b_idx, ctx, scope, skin_group, current_displacers,
                              in_segment_or_site, in_skin_container)
        return

    if tag in STRUCTURAL_TAGS:
        use = xml_node.get('USE')
        if use:
            if tag in ('HAnimJoint', 'HAnimSegment', 'HAnimSite') and xml_node.get('containerField') in ('joints', 'segments', 'sites', 'skeleton'):
                if tag == 'HAnimJoint' and skin_group is not None:
                    skin_idx = parse_array(xml_node.get('skinCoordIndex', ''), int, default=[])
                    skin_wgt = parse_array(xml_node.get('skinCoordWeight', ''), float, default=[])
                    if skin_idx:
                        j_key = scope.prefix + use
                        if j_key not in skin_group.joint_skinning:
                            valid_infl = []
                            for i, idx_val in enumerate(skin_idx):
                                w_val = float(skin_wgt[i]) if i < len(skin_wgt) else 1.0
                                if w_val > 1e-6:
                                    valid_infl.append((idx_val, w_val))
                            skin_group.joint_skinning[j_key] = valid_infl
                return
            key = scope.prefix + use
            source_idx = ctx.def_to_node_idx.get(key)
            if source_idx is not None:
                clone_idx = _clone_gltf_subtree(gltf, source_idx, ctx=ctx)
                attach(clone_idx)
                return
            source = _resolve_def_element(use, scope.def_map, ctx)
            if source is not None and source is not xml_node:
                traverse_x3d_node(source, parent_idx, ctx, scope, skin_group, current_displacers,
                                  in_segment_or_site, in_skin_container, ignore_visible=True)
                return
            ctx.note_use(tag, scope, xml_node)
            return

        def_name = xml_node.get('DEF')
        key = scope.prefix + def_name if def_name else None
        t = np.asarray(parse_array(xml_node.get('translation'), default=[0, 0, 0]) or [0, 0, 0], dtype=float)
        c = np.asarray(parse_array(xml_node.get('center'), default=[0, 0, 0]) or [0, 0, 0], dtype=float)
        rot_aa = parse_array(xml_node.get('rotation'), default=[0, 1, 0, 0]) or [0, 1, 0, 0]
        scl = parse_array(xml_node.get('scale'), default=[1, 1, 1]) or [1, 1, 1]
        outer_idx = len(gltf.nodes)
        gltf.nodes.append(Node(
            name=key or (scope.prefix + xml_node.get('name') if xml_node.get('name') else None) or f"{scope.prefix}{tag}_{outer_idx}",
            translation=[float(x) for x in (t + c)],
            rotation=axis_angle_to_quat(*rot_aa),
            scale=scl,
            children=[]
        ))
        if key: ctx.def_to_node_idx[key] = outer_idx
        ctx.node_to_center[outer_idx] = c
        attach(outer_idx)

        if tag == 'HAnimJoint':
            jname = (xml_node.get('name') or '').strip()
            if jname:
                ctx.joint_name_to_node_idx.setdefault(scope.prefix + jname, outer_idx)
                ctx.joint_name_to_node_idx.setdefault(jname, outer_idx)

        if ctx.bone_mode and ctx.current_bone is not None and xml_node.get('DEF') == 'CenterOfRotationForJoint':
            outer = gltf.nodes[outer_idx]
            on_scale = [float(v) for v in (outer.scale or [1.0, 1.0, 1.0])]
            outer.scale = [0.0, 0.0, 0.0]
            outer.extras = {"x3d_axes": {"on_scale": on_scale}}
            tag_node_interactivity(outer, selectable=False, hoverable=False)

        inner_idx = len(gltf.nodes)
        gltf.nodes.append(Node(
            name=f"{key or scope.prefix + tag}_Inner",
            translation=[float(x) for x in -c],
            children=[]
        ))
        gltf.nodes[outer_idx].children.append(inner_idx)

        group = skin_group
        child_in_seg = in_segment_or_site or (tag in ('HAnimSegment', 'HAnimSite'))
        child_in_skin = in_skin_container or (xml_node.get('containerField') == 'skin')
        if tag == 'HAnimHumanoid':
            sc = next((ch for ch in xml_node if ch.get('containerField') == 'skinCoord'), None)
            sc_name = (sc.get('DEF') or sc.get('USE')) if sc is not None else None
            group = SkinGroup(key or f"{scope.prefix}Humanoid_{outer_idx}", scope, sc_name)
            group.inner_idx = inner_idx
            group.joint_displacers = collect_skin_displacers(xml_node, scope.def_map)
            ctx.skin_groups.append(group)
            child_in_seg = False
            child_in_skin = False

        if tag == 'HAnimJoint':
            skin_idx = parse_array(xml_node.get('skinCoordIndex', ''), int, default=[])
            skin_wgt = parse_array(xml_node.get('skinCoordWeight', ''), float, default=[])
            if skin_idx:
                joint_key = key or f"{scope.prefix}HAnimJoint_{outer_idx}"
                ctx.def_to_node_idx.setdefault(joint_key, outer_idx)
                if group is not None:
                    valid_infl = []
                    for i, idx_val in enumerate(skin_idx):
                        w_val = float(skin_wgt[i]) if i < len(skin_wgt) else 1.0
                        if w_val > 1e-6:
                            valid_infl.append((idx_val, w_val))
                    group.joint_skinning[joint_key] = valid_infl
                else:
                    ctx.note_unhandled('HAnimJoint', 'skinCoordIndex outside humanoid', scope, xml_node)

        for child in xml_node:
            traverse_x3d_node(child, inner_idx, ctx, scope, group, current_displacers,
                              child_in_seg, child_in_skin)
        return

    if tag == 'Shape':
        use = xml_node.get('USE')
        if use:
            mesh_idx = ctx.def_to_mesh.get(scope.prefix + use)
            if mesh_idx is None and scope.prefix == '':
                mesh_idx = ctx.def_to_mesh.get(use)
            source_idx = ctx.def_to_shape_node.get(scope.prefix + use)
            if source_idx is None and scope.prefix == '':
                source_idx = ctx.def_to_shape_node.get(use)

            if mesh_idx is None and source_idx is None:
                source = _resolve_def_element(use, scope.def_map, ctx)
                source_scope = scope
                if source is not None and source is not xml_node:
                    src_text = source.find('.//Text')
                    if src_text is not None:
                        mesh_idx = process_text_primitives(src_text, source.find('.//Appearance'), gltf, ctx.bin_blob,
                                                           source_scope.def_map, ctx.mat_list, source_scope.base, ctx=ctx)
                    else:
                        local_skin = []
                        mesh_to_mtd = {}
                        mesh_idx = process_mesh_primitives([source], gltf, ctx.bin_blob, source_scope.def_map, ctx.mat_list,
                                                           source_scope.base, local_skin, current_displacers, ctx, mesh_to_mtd)
                    if mesh_idx is not None:
                        ctx.def_to_mesh[source_scope.prefix + use] = mesh_idx

            if mesh_idx is not None:
                shape_idx = len(gltf.nodes)
                shape_name = scope.prefix + (xml_node.get('DEF') or use)
                gltf.nodes.append(Node(name=shape_name, mesh=mesh_idx))
                if mesh_idx in ctx.mesh_to_mtd:
                    ctx.node_to_morph_targets[shape_idx] = ctx.mesh_to_mtd[mesh_idx]
                attach(shape_idx)
                ctx.mesh_to_node.setdefault(mesh_idx, shape_idx)
                ctx.mesh_to_nodes.setdefault(mesh_idx, []).append(shape_idx)
                if ctx.bone_mode and ctx.current_bone is not None and skin_group is None:
                    _bone_register_shape(ctx, shape_idx, mesh_idx, attach, shape_name)
                return
            if source_idx is not None:
                clone_idx = _clone_gltf_subtree(gltf, source_idx, ctx=ctx)
                attach(clone_idx)
                return
            ctx.note_use(tag, scope, xml_node)
            return

        text_node = xml_node.find('.//Text')
        local_skin = []
        mesh_to_mtd = {}
        if text_node is not None:
            mesh_idx = process_text_primitives(text_node, xml_node.find('.//Appearance'), gltf, ctx.bin_blob,
                                               scope.def_map, ctx.mat_list, scope.base, ctx=ctx)
        else:
            shape_disps = current_displacers
            if skin_group is not None and skin_group.joint_displacers:
                _sc = xml_node.find('.//Coordinate')
                _sc_name = (_sc.get('DEF') or _sc.get('USE')) if _sc is not None else None
                if _sc_name and _sc_name == skin_group.skincoord_name:
                    shape_disps = list(current_displacers) + [d for d in skin_group.joint_displacers
                                                              if d not in current_displacers]
            mesh_idx = process_mesh_primitives([xml_node], gltf, ctx.bin_blob, scope.def_map, ctx.mat_list,
                                               scope.base, local_skin, shape_disps, ctx, mesh_to_mtd)

        for el in xml_node.iter():
            if el is xml_node or _shape_children_consumed(el): continue
            ctx.note_unhandled(el.tag, 'inside Shape', scope, el)

        if mesh_idx is not None:
            shape_idx = len(gltf.nodes)
            shape_name = scope.prefix + xml_node.get('DEF', f"Shape_{shape_idx}")
            gltf.nodes.append(Node(name=shape_name, mesh=mesh_idx))
            attach(shape_idx)
            ctx.mesh_to_node.setdefault(mesh_idx, shape_idx)
            ctx.mesh_to_nodes.setdefault(mesh_idx, []).append(shape_idx)
            if xml_node.get('DEF'):
                ctx.def_to_shape_node[scope.prefix + xml_node.get('DEF')] = shape_idx
                ctx.def_to_mesh[scope.prefix + xml_node.get('DEF')] = mesh_idx

            if mesh_idx in mesh_to_mtd:
                ctx.node_to_morph_targets[shape_idx] = mesh_to_mtd[mesh_idx]

            if ctx.bone_mode and ctx.current_bone is not None and text_node is None and skin_group is None:
                _bone_register_shape(ctx, shape_idx, mesh_idx, attach, shape_name)
            if local_skin:
                if skin_group is not None:
                    coord = xml_node.find('.//Coordinate')
                    cname = (coord.get('DEF') or coord.get('USE')) if coord is not None else None
                    is_skin_shape = (
                        xml_node.get('containerField') == 'skin'
                        or in_skin_container
                        or bool(skin_group.skincoord_name and cname == skin_group.skincoord_name)
                        or (not in_segment_or_site and not skin_group.skincoord_name)
                    )
                    if is_skin_shape:
                        skin_group.meshes.extend(local_skin)
                else:
                    coord = xml_node.find('.//Coordinate')
                    cname = (coord.get('DEF') or coord.get('USE')) if coord is not None else None
                    ctx.orphan_shapes.append((scope, cname, local_skin))
        return

    if tag in ('WorldInfo', 'NavigationInfo', 'Background', 'AudioClip', 'LoadSensor', 'DirectionalLight', 'PointLight', 'SpotLight'):
        _preserve_behavior(ctx, scope, xml_node, "scene")
        return

    if tag == 'component':
        _preserve_behavior(ctx, scope, xml_node, "component")
        return

    if tag in ('ColorRGBA', 'LineProperties', 'Appearance', 'Material', 'ImageTexture', 'PixelTexture', 'TextureTransform', 'Coordinate', 'TextureCoordinate', 'Normal', 'FontStyle'):
        return

    if tag not in HANDLED_TAGS:
        ctx.note_unhandled(tag, 'Unhandled tag (children still traversed)', scope, xml_node)

    for child in xml_node:
        traverse_x3d_node(child, parent_idx, ctx, scope, skin_group, current_displacers,
                          in_segment_or_site, in_skin_container)

# ---------------------------------------------------------------------------
# Animation & Morph Weight Evaluation
# ---------------------------------------------------------------------------

def propagate_animations_to_clones(ctx):
    gltf = ctx.gltf
    if not ctx.clones_of:
        return
    added = 0
    for anim in gltf.animations:
        extra = []
        for ch in list(anim.channels or []):
            tgt = ch.target
            if tgt is None:
                continue
            ptr = None
            if tgt.extensions and isinstance(tgt.extensions.get('KHR_animation_pointer'), dict):
                ptr = tgt.extensions['KHR_animation_pointer'].get('pointer')
            if ptr is not None:
                m = re.match(r'^/nodes/(\d+)(/.*)$', ptr)
                if not m:
                    continue
                origin = int(m.group(1))
                for c in ctx.clones_of.get(origin, []):
                    extra.append(AnimationChannel(
                        sampler=ch.sampler,
                        target=AnimationChannelTarget(
                            node=None, path=tgt.path,
                            extensions={"KHR_animation_pointer": {"pointer": f"/nodes/{c}{m.group(2)}"}})))
            elif tgt.node is not None:
                for c in ctx.clones_of.get(tgt.node, []):
                    extra.append(AnimationChannel(sampler=ch.sampler,
                                                  target=AnimationChannelTarget(node=c, path=tgt.path)))
        if extra:
            anim.channels.extend(extra)
            added += len(extra)
    if added:
        print(f"  INFO: replayed animation on USE clones: +{added} channel(s) for {len(ctx.clones_of)} animated-or-shared source node(s)")

def instance_skins_for_clones(ctx):
    gltf = ctx.gltf
    if not ctx.clone_events or not gltf.skins:
        return
    root = gltf.nodes[0]
    if root.children is None: root.children = []
    parent_of = {c: i for i, n in enumerate(gltf.nodes) for c in (n.children or [])}
    made, count = {}, 0
    for ev in ctx.clone_events:
        omap = {ctx.clone_origin.get(src, src): new for src, new in ev.items()}
        for src, new in ev.items():
            origin = ctx.clone_origin.get(src, src)
            sk = gltf.nodes[origin].skin
            if sk is None:
                continue
            skin = gltf.skins[sk]
            new_joints = [omap.get(j, j) for j in skin.joints]
            if new_joints == list(skin.joints):
                continue
            key = (sk, tuple(new_joints))
            if key not in made:
                skel = skin.skeleton
                gltf.skins.append(Skin(name=(skin.name or 'Skin') + '__USE', joints=new_joints,
                                       inverseBindMatrices=skin.inverseBindMatrices,
                                       skeleton=omap.get(skel, skel) if skel is not None else None))
                made[key] = len(gltf.skins) - 1
            n = gltf.nodes[new]
            n.skin = made[key]
            n.mesh = gltf.nodes[origin].mesh
            n.translation, n.rotation, n.scale, n.matrix = [0.0, 0.0, 0.0], [0.0, 0.0, 0.0, 1.0], [1.0, 1.0, 1.0], None
            old = parent_of.get(new)
            if old is not None and gltf.nodes[old].children and new in gltf.nodes[old].children:
                gltf.nodes[old].children.remove(new)
            if new not in root.children:
                root.children.append(new)
            parent_of[new] = 0
            count += 1
    if count:
        print(f"  INFO: re-skinned {count} cloned skinned mesh node(s) against their own cloned joints")

def sanitize_animation_tracks(keys, vals, eps=1e-5):
    if len(keys) < 2: return keys, vals

    clean_keys = [float(keys[0])]
    clean_vals = [vals[0]]

    for i in range(1, len(keys)):
        k = float(keys[i])
        v = vals[i]
        prev_k = clean_keys[-1]

        if k <= prev_k:
            if np.allclose(v, clean_vals[-1], atol=1e-6):
                continue
            next_k = float(keys[i + 1]) if (i + 1 < len(keys)) else None
            nudge = min(eps, (next_k - prev_k) * 0.5) if (next_k is not None and next_k > prev_k) else eps
            k = prev_k + nudge

        clean_keys.append(k)
        clean_vals.append(v)

    if len(clean_keys) < 2: return keys, vals
    return np.asarray(clean_keys, dtype=np.float32), np.asarray(clean_vals, dtype=vals.dtype)

def get_interp_weights(keys, k_val):
    if not keys: return {}
    if k_val <= keys[0]: return {0: 1.0}
    if k_val >= keys[-1]: return {len(keys)-1: 1.0}
    for i in range(len(keys)-1):
        if keys[i] <= k_val <= keys[i+1]:
            denom = keys[i+1] - keys[i]
            if denom == 0: return {i: 1.0}
            f = (k_val - keys[i]) / denom
            return {i: 1.0 - f, i+1: f}
    return {}

def evaluate_scalar_interp(interp, k_val):
    keys = parse_array(interp.get('key', ''), float)
    kvs = parse_array(interp.get('keyValue', ''), float)
    if not keys or not kvs: return 0.0
    weights = get_interp_weights(keys, k_val)
    return float(sum(kvs[idx] * w for idx, w in weights.items() if idx < len(kvs)))

def find_driving_timesensor(node, ctx, visited=None):
    if visited is None: visited = set()
    node_id = id(node)
    if node_id in visited: return None
    visited.add(node_id)

    incoming = ctx.get_incoming_routes(node)
    for src_node, _src_field in incoming:
        if src_node.tag == 'TimeSensor':
            return src_node
        ts = find_driving_timesensor(src_node, ctx, visited)
        if ts is not None:
            return ts
    return None

def _eval_interp_vec(interp, k_val, ncomp):
    keys = parse_array(interp.get('key', ''), float)
    kvs = parse_array(interp.get('keyValue', ''), float)
    if not keys or len(kvs) < len(keys) * ncomp: return None
    w = get_interp_weights(keys, k_val)
    return [sum(kvs[i * ncomp + c] * wt for i, wt in w.items()) for c in range(ncomp)]

def _eval_interp_sample(interp, k_val):
    keys = parse_array(interp.get('key', ''), float)
    kv_raw = parse_array(interp.get('keyValue', ''), float)
    if not keys or not kv_raw:
        return None, None
    w = get_interp_weights(keys, k_val)
    if interp.tag in ('OrientationInterpolator', 'SquadOrientationInterpolator'):
        n_q = min(len(keys), len(kv_raw) // 4)
        if n_q == 0:
            return None, None
        quats = [axis_angle_to_quat(*kv_raw[i*4:(i+1)*4]) for i in range(n_q)]
        items = sorted(w.items())
        if len(items) == 1:
            idx = min(items[0][0], n_q - 1)
            return np.array(quats[idx], dtype=np.float32), VEC4
        (i0, w0), (i1, w1) = items[0], items[1]
        q0 = quats[min(i0, n_q - 1)]
        q1 = quats[min(i1, n_q - 1)]
        return np.array(_slerp_quat(q0, q1, float(w1)), dtype=np.float32), VEC4
    if interp.tag == 'ScalarInterpolator':
        n_c = max(1, len(kv_raw) // len(keys))
        arr = np.asarray(kv_raw[:len(keys) * n_c], dtype=np.float64).reshape(len(keys), n_c)
        val = sum(arr[min(i, len(arr) - 1)] * wt for i, wt in w.items())
        return val.astype(np.float32), (SCALAR if n_c == 1 else VEC2)
    n_p = min(len(keys), len(kv_raw) // 3)
    if n_p == 0:
        return None, None
    arr = np.asarray(kv_raw[:n_p * 3], dtype=np.float64).reshape(n_p, 3)
    val = sum(arr[min(i, n_p - 1)] * wt for i, wt in w.items())
    return val.astype(np.float32), VEC3

def convert_texture_transform_animations(ctx, scope, consumed):
    gltf, bin_blob = ctx.gltf, ctx.bin_blob
    field_alias = {'rotation': 'rotation', 'set_rotation': 'rotation',
                   'translation': 'translation', 'set_translation': 'translation',
                   'scale': 'scale', 'set_scale': 'scale',
                   'center': 'center', 'set_center': 'center'}
    expected_tag = {'rotation': ('ScalarInterpolator', 1),
                    'translation': ('PositionInterpolator2D', 2),
                    'scale': ('PositionInterpolator2D', 2),
                    'center': ('PositionInterpolator2D', 2)}

    for tt in scope.root.iter('TextureTransform'):
        tt_def = tt.get('DEF')
        mats = _TT_MATERIALS.get(id(tt))
        if not tt_def or not mats: continue

        by_ts = {}
        for r in scope.root.findall('.//ROUTE'):
            if (r.get('toNode') or '').strip() != tt_def or (r.get('fromField') or '').strip() not in ('value_changed', 'value'): continue
            fld = field_alias.get((r.get('toField') or '').strip())
            interp = scope.def_map.get((r.get('fromNode') or '').strip())
            if fld is None or interp is None: continue
            tag, _n = expected_tag[fld]
            if interp.tag != tag: continue
            ts = find_driving_timesensor(interp, ctx)
            if ts is None or not ts.get('DEF'): continue
            by_ts.setdefault(ts.get('DEF'), (ts, {}))[1][fld] = (interp, r)

        for ts_def, (ts, fields) in by_ts.items():
            cycle = max(float(ts.get('cycleInterval', '1.0') or '1.0'), 1e-6)
            keys_union = set()
            for interp, _r in fields.values():
                keys_union.update(parse_array(interp.get('key', ''), float))
            sorted_keys = sorted(keys_union)
            if len(sorted_keys) < 2: continue

            st_trans = parse_array(tt.get('translation', '0 0'), default=[0.0, 0.0]) or [0.0, 0.0]
            st_scale = parse_array(tt.get('scale', '1 1'), default=[1.0, 1.0]) or [1.0, 1.0]
            st_rot = float(tt.get('rotation', '0') or '0')
            st_center = parse_array(tt.get('center', '0 0'), default=[0.0, 0.0]) or [0.0, 0.0]

            offs, rots, scls = [], [], []
            for k in sorted_keys:
                trans, scale, center, rot = st_trans, st_scale, st_center, st_rot
                if 'rotation' in fields:
                    v = _eval_interp_vec(fields['rotation'][0], k, 1)
                    if v is not None: rot = v[0]
                for name in ('translation', 'scale', 'center'):
                    if name in fields:
                        v = _eval_interp_vec(fields[name][0], k, 2)
                        if v is not None:
                            if name == 'translation': trans = v
                            elif name == 'scale': scale = v
                            else: center = v
                k_off, k_scl, k_rot = _x3d_tt_to_khr(trans, scale, rot, center)
                offs.append(k_off); scls.append(k_scl); rots.append(k_rot)

            time_keys = np.asarray(sorted_keys, dtype=np.float32) * cycle
            acc_t = add_accessor(gltf, bin_blob, time_keys, SCALAR, FLOAT, target=None, add_min_max=True)
            tracks = [('offset', np.asarray(offs, dtype=np.float32), VEC2)]
            if 'rotation' in fields:
                tracks.append(('rotation', np.asarray(rots, dtype=np.float32), SCALAR))
            if 'scale' in fields:
                tracks.append(('scale', np.asarray(scls, dtype=np.float32), VEC2))

            anim_name = f"Anim_{scope.prefix}{ts_def}"
            anim = next((a for a in gltf.animations if a.name == anim_name), None)
            if anim is None:
                anim = Animation(name=anim_name, samplers=[], channels=[])
                anim.extras = {"duration": float(time_keys.max())}
                gltf.animations.append(anim)
            if not isinstance(anim.extras, dict): anim.extras = {}
            anim.extras['duration'] = max(float(anim.extras.get('duration', 0.0)), float(time_keys.max()))

            for prop, arr, a_type in tracks:
                acc_v = add_accessor(gltf, bin_blob, arr, a_type, FLOAT, target=None, add_min_max=False)
                s_idx = len(anim.samplers)
                anim.samplers.append(AnimationSampler(input=acc_t, output=acc_v, interpolation="LINEAR"))
                for m_idx in mats:
                    ptr = (f"/materials/{m_idx}/pbrMetallicRoughness/baseColorTexture/"
                           f"extensions/KHR_texture_transform/{prop}")
                    anim.channels.append(AnimationChannel(
                        sampler=s_idx,
                        target=AnimationChannelTarget(path="pointer",
                                                      extensions={"KHR_animation_pointer": {"pointer": ptr}})))

            for _fld, (interp, r_el) in fields.items():
                consumed.add(id(r_el))
                for r in scope.root.findall('.//ROUTE'):
                    if (r.get('toNode') or '').strip() == interp.get('DEF') and (r.get('fromNode') or '').strip() == ts_def:
                        consumed.add(id(r))

def convert_animations(ctx):
    gltf = ctx.gltf
    bin_blob = ctx.bin_blob
    def_to_node_idx = ctx.def_to_node_idx
    node_to_center = ctx.node_to_center

    target_path_map = {
        'translation': 'translation', 'set_translation': 'translation',
        'position': 'translation',    'set_position': 'translation',
        'rotation': 'rotation',       'set_rotation': 'rotation',
        'orientation': 'rotation',    'set_orientation': 'rotation',
        'scale': 'scale',             'set_scale': 'scale',
        'weight': 'weights',          'set_weight': 'weights',
        'weights': 'weights',         'set_weights': 'weights'
    }

    interp_tags = ('PositionInterpolator', 'OrientationInterpolator', 'SquadOrientationInterpolator', 'ScalarInterpolator')

    scope_audits = {}
    for scope in ctx.scopes:
        scope_audits[id(scope)] = (scope, set(), set())

    for prefix, prefix_scopes in [('', list(ctx.scopes))]:
        routes = {}
        all_interps = {}
        key_of = {}
        time_sensors = []
        seen_ts_keys = set()
        imports_by_scope = {id(sc): _build_import_elements(sc, ctx) for sc in prefix_scopes}

        for sc in prefix_scopes:
            imp = imports_by_scope[id(sc)]
            for route in sc.root.findall('.//ROUTE'):
                fn = (route.get('fromNode') or '').strip()
                ff = (route.get('fromField') or '').strip()
                tn = (route.get('toNode') or '').strip()
                tf = (route.get('toField') or '').strip()
                if not fn or not tn or not ff or not tf:
                    continue
                routes.setdefault((_canon_key(sc, fn, imp), ff), []).append(
                    (_canon_key(sc, tn, imp), tf, route, sc))
            for tag in interp_tags:
                for node in sc.root.findall(f'.//{tag}'):
                    d = (node.get('DEF') or '').strip()
                    if d:
                        k = sc.prefix + d
                        all_interps[k] = (node, sc)
                        key_of[id(node)] = k
            for ts in sc.root.findall('.//TimeSensor'):
                ts_def = (ts.get('DEF') or '').strip()
                if ts_def:
                    k = sc.prefix + ts_def
                    if k not in seen_ts_keys:
                        seen_ts_keys.add(k)
                        key_of[id(ts)] = k
                        time_sensors.append((ts, sc))

        def lookup(key):
            idx = def_to_node_idx.get(key)
            if idx is None and '/' not in key:
                idx = def_to_node_idx.get(key)
            return idx

        for ts, ts_scope in time_sensors:
            ts_def = (ts.get('DEF') or '').strip()
            ts_key = key_of[id(ts)]
            cycle = max(float(ts.get('cycleInterval', '1.0') or '1.0'), 1e-6)
            driven = []
            for out_field in ('fraction_changed', 'cycleTime', 'time', 'fraction'):
                for (to_node, to_field, r_el, r_sc) in routes.get((ts_key, out_field), []):
                    if to_field in ('set_fraction', 'fraction') and to_node in all_interps:
                        driven.append((all_interps[to_node][0], r_el, r_sc, None))
                        if all_interps[to_node][0].tag == 'ScalarInterpolator':
                            for mid_field in ('value_changed', 'value'):
                                for (m_to, m_tf, m_r, m_sc) in routes.get((to_node, mid_field), []):
                                    if m_tf in ('set_fraction', 'fraction') and m_to in all_interps:
                                        driven.append((all_interps[m_to][0], r_el, r_sc, (all_interps[to_node][0], m_r, m_sc)))

            samplers, channels = [], []
            seen_targets = set()
            anim_max_time = 0.0

            for interp, ts_route, ts_r_sc, chain_info in driven:
                targets = []
                for out_f in ('value_changed', 'value'):
                    targets.extend(routes.get((key_of.get(id(interp)), out_f), []))
                raw_keys = parse_array(interp.get('key', ''))
                kv_raw = parse_array(interp.get('keyValue', ''))
                if not targets or len(raw_keys) < 2 or not kv_raw: continue

                made_any = False

                for (to_node, to_field, r_el, r_sc) in targets:
                    node_idx = lookup(to_node)
                    if node_idx is None: continue
                    gltf_path = target_path_map.get(to_field)
                    if not gltf_path: continue

                    if (node_idx, gltf_path) in seen_targets: continue

                    if chain_info is not None:
                        scalar_interp, chain_r, chain_sc = chain_info
                        s_keys = parse_array(scalar_interp.get('key', ''), float)
                        s_vals = parse_array(scalar_interp.get('keyValue', ''), float)
                        if len(s_keys) < 2 or len(s_vals) < len(s_keys):
                            continue
                        t_fracs = list(s_keys)
                        for si in range(len(s_keys) - 1):
                            v0, v1 = s_vals[si], s_vals[si + 1]
                            if abs(v1 - v0) > 1e-9:
                                t0, t1 = s_keys[si], s_keys[si + 1]
                                for ik in raw_keys:
                                    if (v0 < ik < v1) or (v1 < ik < v0):
                                        t_fracs.append(t0 + (t1 - t0) * (ik - v0) / (v1 - v0))
                        t_fracs = sorted(set(round(float(tf), 7) for tf in t_fracs))
                        samples, out_type = [], None
                        for tf in t_fracs:
                            s_val = evaluate_scalar_interp(scalar_interp, tf)
                            val, o_t = _eval_interp_sample(interp, s_val)
                            if val is None:
                                samples = []
                                break
                            samples.append(val)
                            out_type = o_t
                        if len(samples) < 2:
                            continue
                        if out_type == VEC4:
                            for k in range(1, len(samples)):
                                if float(np.dot(samples[k - 1], samples[k])) < 0.0:
                                    samples[k] = -samples[k]
                        vals = np.asarray(samples, dtype=np.float32)
                        if gltf_path == 'translation' and out_type == VEC3 and node_idx in node_to_center:
                            vals = vals + node_to_center[node_idx]
                        keys = np.asarray(t_fracs, dtype=np.float32) * cycle
                    else:
                        keys = np.array(raw_keys, dtype=np.float32) * cycle
                        if interp.tag in ('OrientationInterpolator', 'SquadOrientationInterpolator'):
                            n_q = min(len(keys), len(kv_raw) // 4)
                            if n_q < 2: continue
                            keys = keys[:n_q]
                            raw_quats = [axis_angle_to_quat(*row) for row in np.array(kv_raw[:n_q * 4], dtype=np.float64).reshape(n_q, 4)]
                            for k in range(1, len(raw_quats)):
                                if sum(a * b for a, b in zip(raw_quats[k-1], raw_quats[k])) < 0.0:
                                    raw_quats[k] = [-x for x in raw_quats[k]]
                            vals = np.array(raw_quats, dtype=np.float32)
                            out_type = VEC4
                        elif interp.tag == 'ScalarInterpolator':
                            n_comp = len(kv_raw) // len(keys)
                            if n_comp < 1: continue
                            vals = np.array(kv_raw[:len(keys) * n_comp], dtype=np.float32).reshape(len(keys), n_comp)
                            out_type = SCALAR if vals.shape[1] == 1 else VEC2
                        else:
                            n_p = min(len(keys), len(kv_raw) // 3)
                            if n_p < 2: continue
                            keys = keys[:n_p]
                            vals = np.array(kv_raw[:n_p * 3], dtype=np.float32).reshape(n_p, 3)
                            if gltf_path == 'translation' and node_idx in node_to_center:
                                vals += node_to_center[node_idx]
                            out_type = VEC3

                    if len(vals) != len(keys): continue

                    cur_keys, cur_vals = sanitize_animation_tracks(keys, vals)
                    if len(cur_keys) < 2: continue
                    seen_targets.add((node_idx, gltf_path))
                    anim_max_time = max(anim_max_time, float(cur_keys.max()))

                    acc_t = add_accessor(gltf, bin_blob, cur_keys, SCALAR, FLOAT, target=None, add_min_max=True)
                    acc_v = add_accessor(gltf, bin_blob, cur_vals, out_type, FLOAT, target=None, add_min_max=False)

                    samplers.append(AnimationSampler(input=acc_t, output=acc_v, interpolation="LINEAR"))
                    channels.append(AnimationChannel(sampler=len(samplers)-1, target=AnimationChannelTarget(node=node_idx, path=gltf_path)))
                    scope_audits[id(r_sc)][1].add(id(r_el))
                    made_any = True

                if made_any:
                    scope_audits[id(ts_r_sc)][1].add(id(ts_route))
                    scope_audits[id(ts_scope)][2].update((ts_def, interp.get('DEF')))
                    _iowner = all_interps.get(key_of.get(id(interp)))
                    if _iowner is not None:
                        scope_audits[id(_iowner[1])][2].add(interp.get('DEF'))
                    if chain_info is not None:
                        scalar_interp, chain_r, chain_sc = chain_info
                        scope_audits[id(chain_sc)][1].add(id(chain_r))
                        scope_audits[id(chain_sc)][2].add(scalar_interp.get('DEF'))

            if channels:
                anim = Animation(name=f"Anim_{ts_key}", samplers=samplers, channels=channels)
                anim.extras = {"duration": anim_max_time or cycle}
                gltf.animations.append(anim)

        for sc in prefix_scopes:
            convert_texture_transform_animations(ctx, sc, scope_audits[id(sc)][1])

    morph_interp_defs, morph_disp_defs, morph_ts_defs = set(), set(), set()
    for node_idx, mtd_list in ctx.node_to_morph_targets.items():
        driving_interps = set()
        for mtd in mtd_list:
            if mtd['type'] == 'coord_interp':
                driving_interps.add(mtd['node'])
            elif mtd['type'] == 'displacer':
                for src_node, _fld in ctx.get_incoming_routes(mtd['node'], ['weight', 'set_weight']):
                    driving_interps.add(src_node)

        if not driving_interps: continue

        time_sensor = None
        for interp in driving_interps:
            ts = find_driving_timesensor(interp, ctx)
            if ts is not None:
                time_sensor = ts
                break

        if time_sensor is None: continue

        cycle = max(float(time_sensor.get('cycleInterval', '1.0') or '1.0'), 1e-6)
        all_keys = set()
        for interp in driving_interps:
            for k in parse_array(interp.get('key', ''), float):
                all_keys.add(k)

        sorted_keys = sorted(list(all_keys))
        if len(sorted_keys) < 2: continue

        time_keys = np.asarray(sorted_keys, dtype=np.float32) * cycle
        for k_i in range(1, len(time_keys)):
            if time_keys[k_i] <= time_keys[k_i-1]:
                time_keys[k_i] = time_keys[k_i-1] + 1e-5

        weights_data = []
        for k_val in sorted_keys:
            for mtd in mtd_list:
                w = 0.0
                if mtd['type'] == 'displacer':
                    anim_interp = next((src for src, _fld in ctx.get_incoming_routes(mtd['node'], ['weight', 'set_weight']) if src in driving_interps), None)
                    if anim_interp is not None and anim_interp.tag == 'ScalarInterpolator':
                        w = evaluate_scalar_interp(anim_interp, k_val)
                    else:
                        w = float(mtd['node'].get('weight', '0'))
                elif mtd['type'] == 'coord_interp':
                    if mtd['node'] in driving_interps:
                        w = get_interp_weights(parse_array(mtd['node'].get('key', ''), float), k_val).get(mtd['key_idx'], 0.0)
                weights_data.append(w)

        weights_array = np.asarray(weights_data, dtype=np.float32)
        acc_t = add_accessor(gltf, bin_blob, time_keys, SCALAR, FLOAT, target=None, add_min_max=True)
        acc_w = add_accessor(gltf, bin_blob, weights_array, SCALAR, FLOAT, target=None, add_min_max=False)

        ts_def = time_sensor.get('DEF', f"TimeSensor_{id(time_sensor)}")
        ts_prefix = ''
        for sc in ctx.scopes:
            if sc.def_map.get(ts_def) is time_sensor:
                ts_prefix = sc.prefix
                break
        anim_name = f"Anim_{ts_prefix}{ts_def}"
        anim = next((a for a in gltf.animations if a.name == anim_name), None)
        if not anim:
            anim = Animation(name=anim_name, samplers=[], channels=[])
            anim.extras = {"duration": float(time_keys.max())}
            gltf.animations.append(anim)
        else:
            if hasattr(anim, 'extras') and isinstance(anim.extras, dict):
                anim.extras['duration'] = max(anim.extras.get('duration', 0.0), float(time_keys.max()))

        s_idx = len(anim.samplers)
        anim.samplers.append(AnimationSampler(input=acc_t, output=acc_w, interpolation="LINEAR"))
        anim.channels.append(AnimationChannel(sampler=s_idx, target=AnimationChannelTarget(node=node_idx, path="weights")))

        morph_ts_defs.add(time_sensor.get('DEF'))
        morph_interp_defs.update(i.get('DEF') for i in driving_interps if i.get('DEF'))
        morph_disp_defs.update(m['node'].get('DEF') for m in mtd_list
                               if m['type'] == 'displacer' and m['node'].get('DEF'))

    for scope, consumed, used_defs in scope_audits.values():
        for r in scope.root.findall('.//ROUTE'):
            fn, tn, tf = (r.get('fromNode') or '').strip(), (r.get('toNode') or '').strip(), (r.get('toField') or '').strip()
            if tn in morph_disp_defs and tf in ('weight', 'set_weight') and fn in morph_interp_defs:
                consumed.add(id(r))
            elif tn in morph_interp_defs and tf in ('set_fraction', 'fraction') and fn in morph_ts_defs:
                consumed.add(id(r))
            elif tn in morph_interp_defs and tf in ('set_point', 'point'):
                consumed.add(id(r))
        _audit_animation(scope, ctx, consumed, used_defs)

# ---------------------------------------------------------------------------
# Viewpoint-to-Viewpoint Animation & Interactive Viewpoint Table
# ---------------------------------------------------------------------------

VIEWPOINT_TRANSITION_SECONDS = 2.0
VIEWPOINT_HOLD_SECONDS = 2.0
KEEP_VIEWPOINT_CAMERAS = False
VIEWPOINT_TOUR = True
VIEWPOINT_TOUR_FIRST = True
VIEWPOINT_TOUR_AUTOSTART = True

def _slerp_quat(q0, q1, u):
    q0 = np.asarray(q0, dtype=np.float64)
    q1 = np.asarray(q1, dtype=np.float64)
    q0 /= max(np.linalg.norm(q0), 1e-12)
    q1 /= max(np.linalg.norm(q1), 1e-12)
    dot = float(np.dot(q0, q1))
    if dot < 0.0:
        q1 = -q1
        dot = -dot
    if dot > 0.9995:
        q = q0 + u * (q1 - q0)
        return (q / max(np.linalg.norm(q), 1e-12)).tolist()
    theta_0 = math.acos(min(1.0, max(-1.0, dot)))
    sin_0 = math.sin(theta_0)
    theta = theta_0 * u
    s0 = math.sin(theta_0 - theta) / sin_0
    s1 = math.sin(theta) / sin_0
    q = s0 * q0 + s1 * q1
    return (q / max(np.linalg.norm(q), 1e-12)).tolist()

def _mat3_to_quat(R):
    R = np.array(R, dtype=np.float64)
    n = np.linalg.norm(R, axis=0); n[n == 0] = 1.0
    R = R / n
    tr = R[0, 0] + R[1, 1] + R[2, 2]
    if tr > 0:
        s = math.sqrt(tr + 1.0) * 2
        w, x, y, z = 0.25 * s, (R[2, 1] - R[1, 2]) / s, (R[0, 2] - R[2, 0]) / s, (R[1, 0] - R[0, 1]) / s
    elif R[0, 0] > R[1, 1] and R[0, 0] > R[2, 2]:
        s = math.sqrt(1.0 + R[0, 0] - R[1, 1] - R[2, 2]) * 2
        w, x, y, z = (R[2, 1] - R[1, 2]) / s, 0.25 * s, (R[0, 1] + R[1, 0]) / s, (R[0, 2] + R[2, 0]) / s
    elif R[1, 1] > R[2, 2]:
        s = math.sqrt(1.0 + R[1, 1] - R[0, 0] - R[2, 2]) * 2
        w, x, y, z = (R[0, 2] - R[2, 0]) / s, (R[0, 1] + R[1, 0]) / s, 0.25 * s, (R[1, 2] + R[2, 1]) / s
    else:
        s = math.sqrt(1.0 + R[2, 2] - R[0, 0] - R[1, 1]) * 2
        w, x, y, z = (R[1, 0] - R[0, 1]) / s, (R[0, 2] + R[2, 0]) / s, (R[1, 2] + R[2, 1]) / s, 0.25 * s
    q = np.array([x, y, z, w])
    return q / np.linalg.norm(q)

def _prune_unused_cameras(gltf):
    used = sorted({n.camera for n in gltf.nodes if n.camera is not None})
    remap = {old: new for new, old in enumerate(used)}
    gltf.cameras = [gltf.cameras[o] for o in used]
    for n in gltf.nodes:
        if n.camera is not None:
            n.camera = remap[n.camera]
    for a in gltf.animations:
        for ch in (a.channels or []):
            tgt = ch.target
            if tgt and tgt.extensions and isinstance(tgt.extensions.get('KHR_animation_pointer'), dict):
                ptr = tgt.extensions['KHR_animation_pointer'].get('pointer')
                if isinstance(ptr, str):
                    m = re.match(r'^/cameras/(\d+)(/.*)$', ptr)
                    if m and int(m.group(1)) in remap:
                        tgt.extensions['KHR_animation_pointer']['pointer'] = f"/cameras/{remap[int(m.group(1))]}{m.group(2)}"

def generate_viewpoint_table(ctx, duration=None, keep_cameras=None, tour=None, tour_step=None, tour_hold=None):
    gltf, bin_blob = ctx.gltf, ctx.bin_blob
    trans_dur = float(VIEWPOINT_TRANSITION_SECONDS if duration is None else duration)
    if tour_hold is not None:
        hold_dur = float(tour_hold)
    elif tour_step is not None:
        hold_dur = max(0.0, float(tour_step) - trans_dur)
    else:
        hold_dur = float(VIEWPOINT_HOLD_SECONDS)
    keep_cameras = KEEP_VIEWPOINT_CAMERAS if keep_cameras is None else keep_cameras
    tour = VIEWPOINT_TOUR if tour is None else tour
    if ctx.director_cam_node_idx is not None:
        tour = False

    vp_nodes = list(ctx.viewpoint_nodes)
    N = len(vp_nodes)
    if N < 2: return

    worlds = _world_matrices(gltf)
    poses, fovs = [], []
    for ni in vp_nodes:
        W = worlds[ni]
        poses.append((W[:3, 3].astype(np.float64), _mat3_to_quat(W[:3, :3])))
        fovs.append(float(gltf.cameras[gltf.nodes[ni].camera].perspective.yfov))
    fov_varies = (max(fovs) - min(fovs)) > 1e-6
    first_persp = gltf.cameras[gltf.nodes[vp_nodes[0]].camera].perspective

    names = [gltf.nodes[ni].name or f"Viewpoint_{i}" for i, ni in enumerate(vp_nodes)]
    descriptions = [
        (gltf.nodes[ni].extras or {}).get("x3d_description", "")
        if isinstance(gltf.nodes[ni].extras, dict) else ""
        for ni in vp_nodes
    ]
    table_idx = len(gltf.nodes)
    table_extras = {"event": "goToViewpoint", "viewpoints": names}
    if any(descriptions):
        table_extras["descriptions"] = descriptions
    gltf.nodes.append(Node(name="ViewpointTable", children=[], extras=table_extras))
    base = len(gltf.nodes)
    for i, (t, q) in enumerate(poses):
        node = Node(name=f"vpt{i}",
                    translation=[float(v) for v in t],
                    rotation=[float(v) for v in q])
        if fov_varies:
            node.scale = [fovs[i], 1.0, 1.0]
        gltf.nodes.append(node)
    gltf.nodes[table_idx].children = list(range(base, base + N))
    gltf.scenes[0].nodes.append(table_idx)

    cam_data_idx = len(gltf.cameras)
    gltf.cameras.append(Camera(type="perspective", perspective=Perspective(
        yfov=fovs[0], znear=first_persp.znear, zfar=first_persp.zfar)))
    cam_node = len(gltf.nodes)
    gltf.nodes.append(Node(name="ViewpointCamera", camera=cam_data_idx,
                           translation=[float(v) for v in poses[0][0]],
                           rotation=[float(v) for v in poses[0][1]]))
    gltf.scenes[0].nodes.insert(0, cam_node)

    animated_nodes = {
        ch.target.node
        for a in gltf.animations
        for ch in (a.channels or [])
        if ch.target and ch.target.node is not None
    }
    if not keep_cameras:
        for ni in vp_nodes:
            if ni in animated_nodes:
                continue
            gltf.nodes[ni].camera = None
            gltf.nodes[ni].translation = None
            gltf.nodes[ni].rotation = None
        _prune_unused_cameras(gltf)

    ctx.vp_table = {
        "base": base, "count": N, "camera_node": cam_node,
        "camera": gltf.nodes[cam_node].camera,
        "fov_varies": fov_varies, "duration": float(trans_dur),
        "node_to_vp": {ni: i for i, ni in enumerate(vp_nodes)},
    }

    if tour:
        substeps = 8
        t_cur = 0.0
        times, pos, rot, fov_vals = [], [], [], []
        prev_q = list(poses[0][1])

        for i in range(N):
            p_cur, q_cur_raw = poses[i]
            f_cur = fovs[i]
            q_cur = list(q_cur_raw)
            if sum(a * b for a, b in zip(prev_q, q_cur)) < 0.0:
                q_cur = [-c for c in q_cur]

            if not times:
                times.append(t_cur)
                pos.append(list(p_cur))
                rot.append(list(q_cur))
                fov_vals.append(f_cur)
            elif t_cur > times[-1] + 1e-6:
                times.append(t_cur)
                pos.append(list(p_cur))
                rot.append(list(q_cur))
                fov_vals.append(f_cur)

            if hold_dur > 0.0:
                t_cur += hold_dur
                times.append(t_cur)
                pos.append(list(p_cur))
                rot.append(list(q_cur))
                fov_vals.append(f_cur)

            nxt = (i + 1) % N
            p_nxt, q_nxt_raw = poses[nxt]
            f_nxt = fovs[nxt]
            q_nxt = list(q_nxt_raw)
            if sum(a * b for a, b in zip(q_cur, q_nxt)) < 0.0:
                q_nxt = [-c for c in q_nxt]

            if trans_dur > 0.0:
                for s in range(1, substeps + 1):
                    u = s / float(substeps)
                    e = u * u * (3.0 - 2.0 * u)
                    t_sample = t_cur + u * trans_dur
                    p_sample = [(1.0 - e) * float(p_cur[k]) + e * float(p_nxt[k]) for k in range(3)]
                    q_sample = _slerp_quat(q_cur, q_nxt, e)
                    f_sample = (1.0 - e) * f_cur + e * f_nxt
                    times.append(t_sample)
                    pos.append(p_sample)
                    rot.append(q_sample)
                    fov_vals.append(f_sample)
                t_cur += trans_dur
                prev_q = rot[-1]
            else:
                t_cur += 1e-4
                prev_q = q_cur

        t_acc = add_accessor(gltf, bin_blob, np.array(times, dtype=np.float32), SCALAR, FLOAT, target=None, add_min_max=True)
        p_acc = add_accessor(gltf, bin_blob, np.array(pos, dtype=np.float32), VEC3, FLOAT, target=None)
        r_acc = add_accessor(gltf, bin_blob, np.array(rot, dtype=np.float32), VEC4, FLOAT, target=None)
        samplers = [
            AnimationSampler(input=t_acc, output=p_acc, interpolation="LINEAR"),
            AnimationSampler(input=t_acc, output=r_acc, interpolation="LINEAR")
        ]
        channels = [
            AnimationChannel(sampler=0, target=AnimationChannelTarget(node=cam_node, path="translation")),
            AnimationChannel(sampler=1, target=AnimationChannelTarget(node=cam_node, path="rotation"))
        ]
        if fov_varies:
            f_acc = add_accessor(gltf, bin_blob, np.array(fov_vals, dtype=np.float32), SCALAR, FLOAT, target=None)
            samplers.append(AnimationSampler(input=t_acc, output=f_acc, interpolation="LINEAR"))
            channels.append(AnimationChannel(
                sampler=2,
                target=AnimationChannelTarget(
                    path="pointer",
                    extensions={"KHR_animation_pointer": {"pointer": f"/cameras/{gltf.nodes[cam_node].camera}/perspective/yfov"}}
                )
            ))

        anim = Animation(name="Anim_ViewpointTour", samplers=samplers, channels=channels)
        anim.extras = {"duration": float(times[-1])}
        if VIEWPOINT_TOUR_FIRST:
            gltf.animations.insert(0, anim)
        else:
            gltf.animations.append(anim)
        print(f"  INFO: ViewpointTour animation: {N} stops, hold={hold_dur:.2f}s, transition={trans_dur:.2f}s, total={times[-1]:.2f}s")

    print(f"  INFO: {N} viewpoints -> lookup nodes {base}..{base + N - 1}, camera node {cam_node}"
          f"{' (yfov varies)' if fov_varies else ''}")

def _build_import_elements(scope, ctx, _seen=None):
    """visible (AS) name -> (element, owning child scope, canonical key) for every
    IMPORT in `scope` whose Inline has been loaded, recursively following
    multi-level IMPORT -> EXPORT re-export chains."""
    if _seen is None:
        _seen = set()
    out = {}
    for imp in scope.root.iter('IMPORT'):
        inline_def = (imp.get('inlineDEF') or '').strip()
        exported_name = (imp.get('exportedDEF') or imp.get('importedDEF') or '').strip()
        visible_name = (imp.get('AS') or exported_name).strip()
        if not inline_def or not exported_name or not visible_name:
            continue
        child = scope.inline_children.get(inline_def)
        if child is None:
            continue
        guard = (id(child), exported_name)
        if guard in _seen:
            continue
        _seen.add(guard)
        try:
            local_def = child.export_map.get(exported_name)
            if local_def is None and exported_name in child.def_map:
                local_def = exported_name
            if local_def is not None and local_def in child.def_map:
                out[visible_name] = (child.def_map[local_def], child, child.prefix + local_def)
                continue
            child_imports = _build_import_elements(child, ctx, _seen)
            target_key = local_def if local_def is not None else exported_name
            if target_key in child_imports:
                out[visible_name] = child_imports[target_key]
        finally:
            _seen.discard(guard)
    return out

def _canon_key(scope, name, imports=None):
    """Canonical (scope-qualified) key for a DEF name used in `scope`, following IMPORT."""
    name = (name or '').strip()
    if imports is None:
        return scope.prefix + name
    hit = imports.get(name)
    return hit[2] if hit is not None else scope.prefix + name

def _build_imports(scope, ctx):
    return {alias: entry[2] for alias, entry in _build_import_elements(scope, ctx).items()}

def _parse_hanim_motion_channels(channels):
    if not channels: return []
    tokens = re.findall(r'([A-Za-z_][\w.-]*)(?:\s*\[\s*|\s+)(translation|rotation|scale)\s*\]?', channels)
    if tokens: return [(j, f, 4 if f == 'rotation' else 3) for j, f in tokens]

    raw = re.sub(r'[\[\],]', ' ', channels).split()
    out, i = [], 0
    while i + 1 < len(raw):
        if raw[i+1] in ('translation', 'rotation', 'scale'):
            f = raw[i+1]
            out.append((raw[i], f, 4 if f == 'rotation' else 3))
            i += 2
        else: i += 1
    return out

def _parse_x3d4_motion_channels(channels_str, joints):
    tokens = channels_str.replace(',', ' ').split()
    if not tokens:
        return None
    axis_tokens = {'Xposition', 'Yposition', 'Zposition', 'Xrotation', 'Yrotation', 'Zrotation', 'Xscale', 'Yscale', 'Zscale'}
    if not any(t in axis_tokens for t in tokens):
        return None
    groups = []
    i = 0
    j_idx = 0
    while i < len(tokens):
        if tokens[i].isdigit():
            cnt = int(tokens[i])
            i += 1
            axes = tokens[i:i + cnt]
            i += cnt
            jname = joints[j_idx] if j_idx < len(joints) else f"Joint_{j_idx}"
            groups.append((jname, axes))
            j_idx += 1
        elif tokens[i] in axis_tokens:
            axes = []
            while i < len(tokens) and tokens[i] in axis_tokens:
                axes.append(tokens[i])
                i += 1
            jname = joints[j_idx] if j_idx < len(joints) else f"Joint_{j_idx}"
            groups.append((jname, axes))
            j_idx += 1
        else:
            i += 1
    return groups

def convert_hanim_motions(scope, gltf, bin_blob, def_to_node_idx, node_to_center, prefix='', ctx=None):
    used = set()
    joint_name_map = ctx.joint_name_to_node_idx if ctx is not None else {}

    def lookup_joint(name):
        return (def_to_node_idx.get(prefix + name)
                or def_to_node_idx.get(name)
                or joint_name_map.get(prefix + name)
                or joint_name_map.get(name))

    for motion in scope.root.findall('.//HAnimMotion'):
        values = np.asarray(parse_array(motion.get('values', '')), dtype=np.float32)
        if not values.size: continue
        joints = parse_mfstring(motion.get('joints', '')) or motion.get('joints', '').replace(',', ' ').split()
        channels_str = (motion.get('channels', '') or '').strip()
        x3d4_groups = _parse_x3d4_motion_channels(channels_str, joints)
        ce_raw = parse_mfbool(motion.get('channelsEnabled', ''))

        dt = max(float(motion.get('frameDuration', '0.1')), 1e-6)
        loop = motion.get('loop', 'false').strip().lower() in ('true', '1')
        enabled = motion.get('enabled', 'true').strip().lower() not in ('false', '0')
        samplers, channels_out = [], []

        if x3d4_groups:
            width = sum(len(axes) for _, axes in x3d4_groups)
            if width <= 0 or len(values) < width: continue
            frame_count = len(values) // width
            values = values[:frame_count * width].reshape(frame_count, width)
            if frame_count == 1:
                values = np.vstack([values, values])
                frame_count = 2
            times = (np.arange(frame_count, dtype=np.float32) * dt)
            t_acc = add_accessor(gltf, bin_blob, times, SCALAR, FLOAT, target=None, add_min_max=True)

            cursor = 0
            for ch_i, (joint, axes) in enumerate(x3d4_groups):
                sub = values[:, cursor:cursor + len(axes)]
                cursor += len(axes)
                if ch_i < len(ce_raw) and not ce_raw[ch_i]:
                    continue
                node_idx = lookup_joint(joint)
                if node_idx is None: continue

                pos_idx = {ax: idx for idx, ax in enumerate(axes) if ax in ('Xposition', 'Yposition', 'Zposition')}
                rot_seq = [(ax[0], idx) for idx, ax in enumerate(axes) if ax in ('Xrotation', 'Yrotation', 'Zrotation')]
                scl_idx = {ax: idx for idx, ax in enumerate(axes) if ax in ('Xscale', 'Yscale', 'Zscale')}

                if pos_idx:
                    pos_out = np.zeros((frame_count, 3), dtype=np.float32)
                    for col, ax in enumerate(('Xposition', 'Yposition', 'Zposition')):
                        if ax in pos_idx:
                            pos_out[:, col] = sub[:, pos_idx[ax]]
                    if node_idx in node_to_center:
                        pos_out += node_to_center[node_idx]
                    v_acc = add_accessor(gltf, bin_blob, pos_out, VEC3, FLOAT, target=None)
                    samplers.append(AnimationSampler(input=t_acc, output=v_acc, interpolation='LINEAR'))
                    channels_out.append(AnimationChannel(sampler=len(samplers)-1, target=AnimationChannelTarget(node=node_idx, path='translation')))

                if rot_seq:
                    quats = []
                    for f_i in range(frame_count):
                        axes_rad = [(ax_ch, math.radians(float(sub[f_i, col_i]))) for ax_ch, col_i in rot_seq]
                        q = _euler_axes_to_quat(axes_rad)
                        if quats and sum(a * b for a, b in zip(quats[-1], q)) < 0.0:
                            q = [-c for c in q]
                        quats.append(q)
                    rot_out = np.asarray(quats, dtype=np.float32)
                    v_acc = add_accessor(gltf, bin_blob, rot_out, VEC4, FLOAT, target=None)
                    samplers.append(AnimationSampler(input=t_acc, output=v_acc, interpolation='LINEAR'))
                    channels_out.append(AnimationChannel(sampler=len(samplers)-1, target=AnimationChannelTarget(node=node_idx, path='rotation')))

                if scl_idx:
                    scl_out = np.ones((frame_count, 3), dtype=np.float32)
                    for col, ax in enumerate(('Xscale', 'Yscale', 'Zscale')):
                        if ax in scl_idx:
                            scl_out[:, col] = sub[:, scl_idx[ax]]
                    v_acc = add_accessor(gltf, bin_blob, scl_out, VEC3, FLOAT, target=None)
                    samplers.append(AnimationSampler(input=t_acc, output=v_acc, interpolation='LINEAR'))
                    channels_out.append(AnimationChannel(sampler=len(samplers)-1, target=AnimationChannelTarget(node=node_idx, path='scale')))
        else:
            channels = _parse_hanim_motion_channels(channels_str)
            if not channels and joints:
                channels = [(j, 'rotation', 4) for j in joints]
            if not channels: continue

            width = sum(w for _, _, w in channels)
            if width <= 0 or len(values) < width: continue
            frame_count = len(values) // width
            values = values[:frame_count * width].reshape(frame_count, width)
            if frame_count == 1:
                values = np.vstack([values, values])
                frame_count = 2

            times = (np.arange(frame_count, dtype=np.float32) * dt)
            t_acc = add_accessor(gltf, bin_blob, times, SCALAR, FLOAT, target=None, add_min_max=True)
            cursor = 0

            for ch_i, (joint, field, w) in enumerate(channels):
                data = values[:, cursor:cursor+w]
                cursor += w
                if ch_i < len(ce_raw) and not ce_raw[ch_i]:
                    continue
                node_idx = lookup_joint(joint)
                if node_idx is None: continue

                if field == 'rotation':
                    raw_quats = [axis_angle_to_quat(*row) for row in data]
                    for k in range(1, len(raw_quats)):
                        if sum(a * b for a, b in zip(raw_quats[k-1], raw_quats[k])) < 0.0:
                            raw_quats[k] = [-c for c in raw_quats[k]]
                    out = np.asarray(raw_quats, dtype=np.float32)
                    path, typ = 'rotation', VEC4
                elif field == 'translation':
                    out = data.astype(np.float32).copy()
                    if node_idx in node_to_center: out += node_to_center[node_idx]
                    path, typ = 'translation', VEC3
                else:
                    out = data.astype(np.float32)
                    path, typ = 'scale', VEC3

                v_acc = add_accessor(gltf, bin_blob, out, typ, FLOAT, target=None)
                samplers.append(AnimationSampler(input=t_acc, output=v_acc, interpolation='LINEAR'))
                channels_out.append(AnimationChannel(sampler=len(samplers)-1, target=AnimationChannelTarget(node=node_idx, path=path)))

        if channels_out:
            name = motion.get('name') or motion.get('DEF') or f"HAnimMotion_{len(gltf.animations)}"
            anim_name = f"Anim_{prefix}{name}"
            dur = float(times.max()) if len(times) else 1.0
            anim = Animation(name=anim_name, samplers=samplers, channels=channels_out)
            anim.extras = {"duration": dur}
            gltf.animations.append(anim)
            if ctx is not None:
                ctx.hanim_motion_anims.append({"anim_name": anim_name, "loop": loop, "enabled": enabled, "duration": dur})
            if motion.get('DEF'):
                used.add(motion.get('DEF'))
    return used

def _audit_animation(scope, ctx, consumed, used_defs):
    for r in scope.root.findall('.//ROUTE'):
        if id(r) not in consumed:
            ctx.behavior.append({
                "type": "ROUTE", "file": scope.filename, "prefix": scope.prefix,
                "fromNode": r.get('fromNode'), "fromField": r.get('fromField'),
                "toNode": r.get('toNode'), "toField": r.get('toField'),
                "converted": False
            })

# ---------------------------------------------------------------------------
# KHR_interactivity Behavior Graph Generator
# ---------------------------------------------------------------------------

EXCLUSIVE_AUTOSTART = False

def build_khr_interactivity(ctx):
    gltf = ctx.gltf
    graph_nodes = []

    types, type_idx = [], {}
    def T(sig):
        if sig not in type_idx:
            type_idx[sig] = len(types)
            types.append({"signature": sig})
        return type_idx[sig]

    declarations, decl_idx = [], {}
    def D(op, extension=None, outputs=None):
        key = (op, extension)
        if key not in decl_idx:
            d = {"op": op}
            if extension:
                d["extension"] = extension
            if outputs:
                d["outputValueSockets"] = {k: {"type": T(v)} for k, v in outputs.items()}
            decl_idx[key] = len(declarations)
            declarations.append(d)
        return decl_idx[key]

    ON_SELECT_OUTPUTS = {
        "selectedNode": "ref", "controllerIndex": "int",
        "selectionPoint": "float3", "selectionRayOrigin": "float3",
        "event": "ref"
    }

    def lit(sig, v):
        return {"type": T(sig), "value": list(v) if isinstance(v, (list, tuple)) else [v]}

    def link(node, socket="value"):
        return {"node": node, "socket": socket}

    def cfg(**kw):
        return {k: {"value": v if isinstance(v, list) else [v]} for k, v in kw.items()}

    def add_node(op, configuration=None, values=None, extension=None, outputs=None):
        node_def = {"declaration": D(op, extension, outputs)}
        if configuration: node_def["configuration"] = configuration
        if values:        node_def["values"] = values
        graph_nodes.append(node_def)
        return len(graph_nodes) - 1

    def connect(src, dst, out="out"):
        assert dst > src, f"flows must target a higher node index ({src}.{out} -> {dst})"
        graph_nodes[src].setdefault("flows", {})[out] = {"node": dst, "socket": "in"}

    def chain(first, rest):
        prev = first
        for n in rest:
            connect(prev, n)
            prev = n
        return prev

    class _FlowChain:
        """Composes linear nodes and flow/branch subgraphs into a valid DAG."""
        def __init__(self):
            self.entry = None
            self.exits = []  # list of (node_idx, socket_name)

        def append_node(self, node_idx):
            if self.entry is None:
                self.entry = node_idx
            else:
                for src_n, sock in self.exits:
                    connect(src_n, node_idx, sock)
            self.exits = [(node_idx, "out")]

        def append_branch(self, br_node, true_chain, false_chain):
            if self.entry is None:
                self.entry = br_node
            else:
                for src_n, sock in self.exits:
                    connect(src_n, br_node, sock)
            new_exits = []
            if true_chain is not None and true_chain.entry is not None:
                connect(br_node, true_chain.entry, "true")
                new_exits.extend(true_chain.exits)
            else:
                new_exits.append((br_node, "true"))
            if false_chain is not None and false_chain.entry is not None:
                connect(br_node, false_chain.entry, "false")
                new_exits.extend(false_chain.exits)
            else:
                new_exits.append((br_node, "false"))
            self.exits = new_exits

        def attach_after(self, src_node, socket="out"):
            if self.entry is not None:
                connect(src_node, self.entry, socket)

    events = []
    variables, var_map = [], {}
    def get_or_create_var(var_name, sig="bool", default_val=False):
        if var_name not in var_map:
            var_map[var_name] = len(variables)
            variables.append({"name": var_name, "type": T(sig), "value": [default_val]})
        return var_map[var_name]

    def _set_var_expr(var_idx, expr):
        return add_node("variable/set", configuration=cfg(variables=[var_idx]),
                        values={str(var_idx): expr})

    anim_name_to_idx = {anim.name: idx for idx, anim in enumerate(gltf.animations)}

    # Collect ALL TimeSensors across all scopes (including pure master clocks with no Anim_* track)
    all_ts_meta = {}
    ts_info = {}
    for scope in ctx.scopes:
        for ts in scope.root.findall('.//TimeSensor'):
            ts_def = (ts.get('DEF') or '').strip()
            if not ts_def:
                continue
            ts_key = scope.prefix + ts_def
            anim_idx = anim_name_to_idx.get(f"Anim_{ts_key}")
            cycle = max(float(ts.get('cycleInterval', '1.0') or '1.0'), 1e-6)
            dur = cycle
            if anim_idx is not None and anim_idx < len(gltf.animations):
                dur = getattr(gltf.animations[anim_idx], 'extras', {}).get('duration', cycle)
            loop = (ts.get('loop', 'false') or 'false').strip().lower() in ('true', '1')
            enabled = (ts.get('enabled', 'true') or 'true').strip().lower() not in ('false', '0')
            start_time = float(ts.get('startTime', '0') or '0')
            stop_time = float(ts.get('stopTime', '0') or '0')
            all_ts_meta[ts_key] = {
                "key": ts_key,
                "el": ts,
                "anim": anim_idx,
                "cycle": cycle,
                "loop": loop,
                "enabled": enabled,
                "start_time": start_time,
                "stop_time": stop_time,
                "duration": max(float(dur), 1e-4),
            }
            if anim_idx is not None:
                ts_info[ts_key] = {
                    "anim": anim_idx,
                    "loop": loop,
                    "enabled": enabled,
                    "start_time": start_time,
                    "stop_time": stop_time,
                    "duration": max(float(dur), 1e-4),
                }

    anim_starts = {}
    def play_nodes(anim_idx, loop, duration=1.0):
        if loop:
            end_src = add_node("math/Inf")
            end_val = link(end_src)
        else:
            end_src = None
            end_val = lit("float", max(float(duration), 1e-4))

        start = add_node("animation/start", values={
            "animation": lit("ref", f"/animations/{anim_idx}"),
            "startTime": lit("float", 0.0),
            "endTime":   end_val,
            "speed":     lit("float", 1.0),
        })
        anim_starts.setdefault(anim_idx, []).append(start)
        return ([end_src, start] if end_src is not None else [start])

    def stop_node(anim_idx):
        return add_node("animation/stop", values={"animation": lit("ref", f"/animations/{anim_idx}")})

    def set_visible_node(node_idx, flag):
        return add_node("pointer/set",
                        configuration=cfg(pointer=f"/nodes/{node_idx}/extensions/KHR_node_visibility/visible",
                                          type=T("bool")),
                        values={"value": lit("bool", flag)})

    def set_var_node(var_idx, flag):
        return _set_var_expr(var_idx, lit("bool", flag))

    def on_select(node_idx):
        return add_node("event/onSelect", configuration=cfg(nodeIndex=node_idx),
                        extension="KHR_node_selectability", outputs=ON_SELECT_OUTPUTS)

    if ctx.sensor_nodes:
        active_sensor = get_or_create_var("active_x3d_sensor", "int", -1)
        for sensor in ctx.sensor_nodes:
            if sensor["type"] == "StringSensor":
                continue
            root_idx = sensor.get("parent_idx")
            candidates, stack, seen = [], ([root_idx] if root_idx is not None else []), set()
            while stack:
                current = stack.pop()
                if current in seen or current is None or current < 0 or current >= len(gltf.nodes):
                    continue
                seen.add(current)
                gn = gltf.nodes[current]
                if gn.mesh is not None:
                    tag_node_interactivity(gn, selectable=True)
                    candidates.append(current)
                stack.extend(gn.children or [])
            for target_idx in candidates:
                selected = on_select(target_idx)
                set_active_sensor = add_node(
                    "variable/set",
                    configuration=cfg(variables=[active_sensor]),
                    values={str(active_sensor): lit("int", sensor["node_idx"])})
                connect(selected, set_active_sensor)

    sel_bones = [(n, b) for n, b in enumerate(ctx.interactive_bones)
                 if b.get('pickable') and b.get('focus_anim_idx') is not None]
    if sel_bones:
        active_var = get_or_create_var("active_bone", "int", -1)
        get_active = add_node("variable/get", configuration=cfg(variable=active_var))
        clear_ids = list(ctx.clear_anim_indices)

        def play_clip(anim_idx, start=0.0, end=1.0):
            return add_node("animation/start", values={
                "animation": lit("ref", f"/animations/{anim_idx}"),
                "startTime": lit("float", float(start)),
                "endTime":   lit("float", float(end)),
                "speed":     lit("float", 1.0),
            })

        def set_active(v):
            return add_node("variable/set", configuration=cfg(variables=[active_var]),
                            values={str(active_var): lit("int", v)})

        for bone_no, bone in sel_bones:
            sels = [on_select(ni) for ni in bone['mesh_nodes']]
            eq = add_node("math/eq", values={"a": link(get_active), "b": lit("int", bone_no)})
            br = add_node("flow/branch", values={"condition": link(eq)})
            for sel in sels: connect(sel, br)

            ret = play_clip(bone['return_anim_idx'])
            off = set_active(-1)
            connect(ret, off)
            graph_nodes[br].setdefault("flows", {})["true"] = {"node": ret, "socket": "in"}

            seq = [play_clip(ai, 1.0, 1.0) for ai in clear_ids]
            if ctx.reset_anim_idx is not None: seq.append(play_clip(ctx.reset_anim_idx, 1.0, 1.0))
            seq.append(play_clip(bone['focus_anim_idx']))
            seq.append(set_active(bone_no))
            for x, y in zip(seq, seq[1:]): connect(x, y)
            graph_nodes[br].setdefault("flows", {})["false"] = {"node": seq[0], "socket": "in"}

    # Canonicalize ALL routes across all scopes (following multi-level IMPORT/EXPORT)
    all_routes = []
    for scope in ctx.scopes:
        _imp = _build_import_elements(scope, ctx)
        for r in scope.root.findall('.//ROUTE'):
            ff = (r.get('fromField') or '').strip()
            tf = (r.get('toField') or '').strip()
            fn = (r.get('fromNode') or '').strip()
            tn = (r.get('toNode') or '').strip()
            if not fn or not tn or not ff or not tf:
                continue
            all_routes.append({
                "fromNode": _canon_key(scope, fn, _imp),
                "fromField": ff,
                "toNode": _canon_key(scope, tn, _imp),
                "toField": tf,
                "scope": scope
            })

    # Collect BooleanSequencer / BooleanFilter / BooleanToggle / TimeTrigger nodes
    bool_seqs, bool_filters, bool_toggles, time_triggers = {}, {}, {}, {}
    for scope in ctx.scopes:
        for el in scope.root.iter():
            d = (el.get('DEF') or '').strip()
            if not d:
                continue
            k = scope.prefix + d
            if el.tag == 'BooleanSequencer':
                keys = parse_array(el.get('key', ''), float)
                vals = parse_mfbool(el.get('keyValue', ''))
                pairs = list(zip(keys, vals))
                if pairs:
                    collapsed = [pairs[0]]
                    for ki, vi in pairs[1:]:
                        if vi != collapsed[-1][1]:
                            collapsed.append((ki, vi))
                    bool_seqs[k] = {"pairs": pairs, "collapsed": collapsed, "el": el}
            elif el.tag == 'BooleanFilter':
                bool_filters[k] = el
            elif el.tag == 'BooleanToggle':
                bool_toggles[k] = el
            elif el.tag == 'TimeTrigger':
                time_triggers[k] = el

    routes_by_src = {}
    for r in all_routes:
        routes_by_src.setdefault((r["fromNode"], r["fromField"]), []).append(r)

    START_FIELDS = ('set_startTime', 'set_triggerTime', 'startTime')
    STOP_FIELDS  = ('set_stopTime', 'stopTime')
    EN_FIELDS    = ('set_enabled', 'enabled')

    ts_has_enabled_route = {
        r["toNode"] for r in all_routes
        if r["toNode"] in all_ts_meta and r["toField"] in EN_FIELDS
    }
    sequenced_ts = set()
    controlled_ts = set()
    for r in all_routes:
        if r["toNode"] not in all_ts_meta:
            continue
        if r["toField"] in START_FIELDS + STOP_FIELDS + EN_FIELDS:
            controlled_ts.add(r["toNode"])
            if (r["fromNode"] in bool_seqs or r["fromNode"] in bool_filters
                    or r["fromNode"] in time_triggers):
                sequenced_ts.add(r["toNode"])

    clock_cycle_ts = set()
    seq_fraction_links = []
    for r in all_routes:
        src_k = r["fromNode"]
        if src_k not in all_ts_meta:
            continue
        if r["fromField"] in ('cycleTime', 'time'):
            clock_cycle_ts.add(src_k)
        elif (r["fromField"] in ('fraction_changed', 'fraction')
              and r["toNode"] in bool_seqs
              and r["toField"] in ('set_fraction', 'fraction')):
            seq_fraction_links.append((src_k, r["toNode"]))

    active_var_ts = set(clock_cycle_ts) | {t for t, _ in seq_fraction_links} | controlled_ts
    ts_vars = {}
    def ensure_ts_vars(ts_key):
        if ts_key in ts_vars:
            return ts_vars[ts_key]
        meta = all_ts_meta[ts_key]
        safe = re.sub(r'\W+', '_', ts_key)
        init_active = bool(
            meta["enabled"] and ts_key not in sequenced_ts and (
                (meta["loop"] and meta["stop_time"] <= meta["start_time"])
                or (ts_key not in controlled_ts and meta["start_time"] <= 0.0)
            )
        )
        ts_vars[ts_key] = {
            "enabled":     get_or_create_var(f"ts_en_{safe}", "bool", meta["enabled"]),
            "active":      get_or_create_var(f"ts_act_{safe}", "bool", init_active),
            "cycle_start": get_or_create_var(f"ts_c0_{safe}", "float", 0.0),
            "next_cycle":  get_or_create_var(f"ts_nxt_{safe}", "float", 0.0),
        }
        return ts_vars[ts_key]

    for k in sorted(active_var_ts):
        if k in all_ts_meta:
            ensure_ts_vars(k)

    clock_now_var = None
    if ts_vars:
        clock_now_var = get_or_create_var("x3d_clock_now", "float", 0.0)
        tick_clk = add_node("event/onTick")
        upd_now = _set_var_expr(clock_now_var, link(tick_clk, "timeSinceStart"))
        connect(tick_clk, upd_now)

    def _emit_ts_start(ts_key, t_expr, fc, guard_enabled=True):
        meta = all_ts_meta[ts_key]
        tv = ensure_ts_vars(ts_key)
        fc.append_node(_set_var_expr(tv["active"], lit("bool", True)))
        fc.append_node(_set_var_expr(tv["cycle_start"], t_expr))
        fc.append_node(_set_var_expr(tv["next_cycle"], t_expr))
        if meta["anim"] is not None:
            if guard_enabled and ts_key in ts_has_enabled_route:
                en_get = add_node("variable/get", configuration=cfg(variable=tv["enabled"]))
                br_en = add_node("flow/branch", values={"condition": link(en_get)})
                t_fc = _FlowChain()
                t_fc.append_node(play_nodes(meta["anim"], meta["loop"], meta["duration"])[-1])
                fc.append_branch(br_en, t_fc, None)
            else:
                fc.append_node(play_nodes(meta["anim"], meta["loop"], meta["duration"])[-1])

    def _emit_ts_stop(ts_key, fc):
        meta = all_ts_meta[ts_key]
        tv = ensure_ts_vars(ts_key)
        fc.append_node(_set_var_expr(tv["active"], lit("bool", False)))
        if meta["anim"] is not None:
            fc.append_node(stop_node(meta["anim"]))

    def _emit_ts_enable(ts_key, flag, t_expr, fc):
        tv = ensure_ts_vars(ts_key)
        fc.append_node(_set_var_expr(tv["enabled"], lit("bool", flag)))
        if flag:
            _emit_ts_start(ts_key, t_expr, fc, guard_enabled=False)
        else:
            _emit_ts_stop(ts_key, fc)

    seq_step_vars = {}
    def _ensure_seq_step_var(seq_key):
        if seq_key not in seq_step_vars:
            safe = re.sub(r'\W+', '_', seq_key)
            seq_step_vars[seq_key] = get_or_create_var(f"seq_idx_{safe}", "int", -1)
        return seq_step_vars[seq_key]

    def _emit_bool_actions(src_key, src_field, bool_val, t_expr, fc, visited):
        """Recursively compile X3D event edges from (src_key, src_field) with value bool_val
        into a valid _FlowChain DAG (strictly preserving dst > src)."""
        edge_guard = (src_key, src_field, bool_val)
        if edge_guard in visited:
            return
        visited = visited | {edge_guard}

        for r in routes_by_src.get((src_key, src_field), []):
            tn, tf = r["toNode"], r["toField"]

            if tn in all_ts_meta:
                if tf in EN_FIELDS:
                    _emit_ts_enable(tn, bool(bool_val), t_expr, fc)
                elif tf in START_FIELDS:
                    _emit_ts_start(tn, t_expr, fc, guard_enabled=True)
                elif tf in STOP_FIELDS:
                    _emit_ts_stop(tn, fc)
                continue

            if tn in bool_filters and tf in ('set_boolean', 'boolean'):
                if bool_val:
                    _emit_bool_actions(tn, 'inputTrue', True, t_expr, fc, visited)
                else:
                    _emit_bool_actions(tn, 'inputFalse', False, t_expr, fc, visited)
                _emit_bool_actions(tn, 'inputNegate', not bool_val, t_expr, fc, visited)
                continue

            if tn in time_triggers and tf in ('set_boolean', 'boolean'):
                if bool_val:
                    _emit_bool_actions(tn, 'triggerTime', True, t_expr, fc, visited)
                else:
                    msg = (f"TimeTrigger '{tn}' received FALSE from '{src_key}.{src_field}' "
                           f"(in X3D TimeTrigger ignores FALSE; route BooleanFilter.inputNegate instead)")
                    if msg not in ctx.logic_warnings:
                        ctx.logic_warnings.append(msg)
                continue

            if tn in bool_seqs and tf in ('next', 'previous'):
                pairs = bool_seqs[tn]["pairs"]
                n_p = len(pairs)
                if n_p == 0:
                    continue
                idx_var = _ensure_seq_step_var(tn)
                cur_i = add_node("variable/get", configuration=cfg(variable=idx_var))
                if tf == 'next':
                    add_n = add_node("math/add", values={"a": link(cur_i), "b": lit("int", 1)})
                else:
                    is_neg = add_node("math/lt", values={"a": link(cur_i), "b": lit("int", 0)})
                    base_i = add_node("math/select", values={"condition": link(is_neg), "a": lit("int", 0), "b": link(cur_i)})
                    add_n = add_node("math/add", values={"a": link(base_i), "b": lit("int", n_p - 1)})
                mod_n = add_node("math/rem", values={"a": link(add_n), "b": lit("int", n_p)})
                fc.append_node(_set_var_expr(idx_var, link(mod_n)))

                true_indices = [i for i, (_k, v) in enumerate(pairs) if v]
                is_true_expr = lit("bool", False)
                if true_indices:
                    eq_nodes = [add_node("math/eq", values={"a": link(mod_n), "b": lit("int", ti)}) for ti in true_indices]
                    cur_or = link(eq_nodes[0])
                    for en in eq_nodes[1:]:
                        cur_or = link(add_node("math/or", values={"a": cur_or, "b": link(en)}))
                    is_true_expr = cur_or

                br_s = add_node("flow/branch", values={"condition": is_true_expr})
                t_fc, f_fc = _FlowChain(), _FlowChain()
                _emit_bool_actions(tn, 'value_changed', True, t_expr, t_fc, visited)
                _emit_bool_actions(tn, 'value', True, t_expr, t_fc, visited)
                _emit_bool_actions(tn, 'value_changed', False, t_expr, f_fc, visited)
                _emit_bool_actions(tn, 'value', False, t_expr, f_fc, visited)
                fc.append_branch(br_s, t_fc, f_fc)
                continue

            if tn in bool_toggles and tf in ('set_boolean', 'boolean') and bool_val:
                tog_var = get_or_create_var(f"toggle_{tn}", "bool", False)
                g_v = add_node("variable/get", configuration=cfg(variable=tog_var))
                nxt_v = add_node("math/not", values={"a": link(g_v)})
                fc.append_node(_set_var_expr(tog_var, link(nxt_v)))
                br_t = add_node("flow/branch", values={"condition": link(nxt_v)})
                t_fc, f_fc = _FlowChain(), _FlowChain()
                _emit_bool_actions(tn, 'toggle_changed', True, t_expr, t_fc, visited)
                _emit_bool_actions(tn, 'toggle', True, t_expr, t_fc, visited)
                _emit_bool_actions(tn, 'toggle_changed', False, t_expr, f_fc, visited)
                _emit_bool_actions(tn, 'toggle', False, t_expr, f_fc, visited)
                fc.append_branch(br_t, t_fc, f_fc)
                continue

            t_node_idx = ctx.def_to_node_idx.get(tn)
            if t_node_idx is not None and tf in ('set_visible', 'visible'):
                fc.append_node(set_visible_node(t_node_idx, bool(bool_val)))

    # Static Script.initialize() field assignments
    for scope in ctx.scopes:
        for script_el in scope.root.findall('.//Script'):
            script_def = script_el.get('DEF')
            if not script_def:
                continue
            script_key = scope.prefix + script_def
            sources = _x3d_script_metadata(script_el).get('inlineSource', [])
            code = '\n'.join(sources)[:1000000]
            init_match = re.search(
                r'function\s+initialize\s*\([^)]*\)\s*\{([\s\S]*?)\}',
                code, re.I)
            if not init_match:
                continue
            body = init_match.group(1)
            field_defs = {
                f.get('name'): f for f in script_el.findall('./field')
                if f.get('name') and f.get('accessType') in ('outputOnly', 'inputOutput')
            }
            assignments = {}
            for fname, f_el in field_defs.items():
                m = re.search(r'(?:this\s*\.\s*)?' + re.escape(fname) +
                              r'\s*=\s*([^;]+);', body)
                if not m:
                    continue
                expr = m.group(1).strip()
                if len(expr) > 256:
                    continue
                val = None
                if expr.lower() in ('true', 'false'):
                    val = ('bool', expr.lower() == 'true')
                else:
                    nums = re.findall(r'[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?', expr)
                    if nums and re.fullmatch(
                        r'\s*(?:new\s+\w+\s*\()?\s*[-+\d.eE,\s]+\)?\s*', expr):
                        arr = [float(x) for x in nums]
                        ftype = (f_el.get('type') or '').lower()
                        if ftype in ('sfvec2f', 'sfvec2d') and len(arr) >= 2:
                            val = ('float2', arr[:2])
                        elif ftype in ('sfvec3f', 'sfvec3d') and len(arr) >= 3:
                            val = ('float3', arr[:3])
                        elif ftype in ('sfvec4f', 'sfvec4d') and len(arr) >= 4:
                            val = ('float4', arr[:4])
                        elif len(arr) == 1:
                            val = ('float', arr[0])
                if val is not None:
                    assignments[fname] = val

            for out_field, (sig, value) in assignments.items():
                outgoing = [r for r in all_routes
                            if r['fromNode'] == script_key and r['fromField'] == out_field]
                for route in outgoing:
                    target_idx = ctx.def_to_node_idx.get(route['toNode'])
                    target_field = (route['toField'] or '').replace('set_', '')
                    target_path = {'translation': 'translation', 'rotation': 'rotation',
                                   'scale': 'scale'}.get(target_field)
                    expected_sig = {'translation': 'float3', 'rotation': 'float4',
                                    'scale': 'float3'}.get(target_field)
                    if target_idx is None or target_path is None or sig != expected_sig:
                        continue
                    start = add_node('event/onStart')
                    set_value = add_node(
                        'pointer/set',
                        configuration=cfg(pointer=f'/nodes/{target_idx}/{target_path}',
                                          type=T(sig)),
                        values={'value': lit(sig, value)})
                    connect(start, set_value)

    touch_ctl = {}
    for r in all_routes:
        if r["fromField"] not in ('touchTime', 'isActive') or r["toNode"] not in all_ts_meta:
            continue
        if r["toField"] in START_FIELDS or r["toField"] in EN_FIELDS:
            touch_ctl.setdefault(r["fromNode"], {"start": [], "stop": []})["start"].append(r["toNode"])
        elif r["toField"] in STOP_FIELDS:
            touch_ctl.setdefault(r["fromNode"], {"start": [], "stop": []})["stop"].append(r["toNode"])

    parent = {k: k for k in ts_info}
    def find(k):
        while parent[k] != k:
            parent[k] = parent[parent[k]]
            k = parent[k]
        return k
    for ctl in touch_ctl.values():
        members = [m for m in ctl["start"] + ctl["stop"] if m in parent]
        for m in members[1:]:
            parent[find(m)] = find(members[0])

    # Autoplay gating: sequenced child TimeSensors wait for their BooleanSequencer;
    # other controlled TimeSensors only autoplay if enabled + loop + stopTime <= startTime.
    autoplay = []
    for ts_key, info in ts_info.items():
        meta = all_ts_meta.get(ts_key, info)
        if ts_key in sequenced_ts:
            continue
        if ts_key in controlled_ts:
            if meta["enabled"] and meta["loop"] and meta["stop_time"] <= meta["start_time"]:
                autoplay.append(ts_key)
        else:
            if info["enabled"] and (info["loop"] or info["start_time"] <= 0):
                autoplay.append(ts_key)

    if EXCLUSIVE_AUTOSTART:
        seen_groups, kept = set(), []
        for k in autoplay:
            g = find(k)
            if g in seen_groups and any(k in c["start"] + c["stop"] for c in touch_ctl.values()):
                continue
            seen_groups.add(g)
            kept.append(k)
        autoplay = kept
    for ts_key in autoplay:
        info = ts_info[ts_key]
        on_start = add_node("event/onStart")
        res_nodes = play_nodes(info["anim"], info["loop"], info["duration"])
        connect(on_start, res_nodes[-1])

    for hm in ctx.hanim_motion_anims:
        if not hm["enabled"]:
            continue
        anim_idx = anim_name_to_idx.get(hm["anim_name"])
        if anim_idx is not None:
            on_start = add_node("event/onStart")
            res_nodes = play_nodes(anim_idx, hm["loop"], hm["duration"])
            connect(on_start, res_nodes[-1])

    for trig in ctx.audio_triggers:
        touch_node_idx = ctx.def_to_node_idx.get(trig["sensor_key"])
        if touch_node_idx is not None:
            sel = on_select(touch_node_idx)
            set_play = add_node(
                "pointer/set",
                configuration=cfg(
                    pointer=f"/extensions/KHR_audio_emitter/sources/{trig['source_idx']}/autoPlay",
                    type=T("bool")
                ),
                values={"value": lit("bool", True)}
            )
            connect(sel, set_play)

    # TouchSensor -> TimeSensor (syncs runtime clock variables too)
    for sensor_key, ctl in touch_ctl.items():
        touch_node_idx = ctx.def_to_node_idx.get(sensor_key)
        if touch_node_idx is None:
            continue
        stop_keys = []
        for k in ctl["stop"] + ctl["start"]:
            if k not in stop_keys:
                stop_keys.append(k)
        sel = on_select(touch_node_idx)
        fc = _FlowChain()
        for k in stop_keys:
            _emit_ts_stop(k, fc)
        if ctl["start"] and clock_now_var is not None:
            t_now_expr = link(add_node("variable/get", configuration=cfg(variable=clock_now_var)))
            for k in ctl["start"]:
                _emit_ts_start(k, t_now_expr, fc, guard_enabled=False)
        fc.attach_after(sel)

    # TouchSensor -> BooleanToggle
    toggle_routes = [
        r for r in all_routes
        if r["fromField"] in ('touchTime', 'isActive', 'isOver') and r["toField"] in ('set_boolean', 'toggle')
    ]
    for tr in toggle_routes:
        trigger_node_idx = ctx.def_to_node_idx.get(tr["fromNode"])
        toggle_def = tr["toNode"]
        if trigger_node_idx is None:
            continue

        var_idx = get_or_create_var(f"toggle_{toggle_def}", "bool", False)
        get_var = add_node("variable/get", configuration=cfg(variable=var_idx))
        sel     = on_select(trigger_node_idx)
        branch  = add_node("flow/branch", values={"condition": link(get_var)})
        connect(sel, branch)

        t_now_expr = (link(add_node("variable/get", configuration=cfg(variable=clock_now_var)))
                      if clock_now_var is not None else lit("float", 0.0))

        for state_after, out_socket in ((True, "false"), (False, "true")):
            arm_fc = _FlowChain()
            _emit_bool_actions(toggle_def, 'toggle', state_after, t_now_expr, arm_fc, set())
            _emit_bool_actions(toggle_def, 'toggle_changed', state_after, t_now_expr, arm_fc, set())
            _emit_bool_actions(toggle_def, 'bool_changed', state_after, t_now_expr, arm_fc, set())
            arm_fc.append_node(_set_var_expr(var_idx, lit("bool", state_after)))
            arm_fc.attach_after(branch, out_socket)

    # ProximitySensor
    for ps in ctx.proximity_sensors:
        if not ps.get('enabled', True): continue
        sensor_def = ps.get('def')
        sensor_node_idx = ps.get('node_idx')
        if sensor_node_idx is None: continue

        downstream = [r for r in all_routes if r["fromNode"] == sensor_def]
        if not downstream: continue

        var_inside_idx = get_or_create_var(f"inside_{sensor_def}", "bool", False)

        cam_pos_node = add_node("pointer/get", configuration=cfg(
            pointer="/extensions/KHR_interactivity/activeCamera/position",
            type=T("float3")
        ))
        mat_node = add_node("pointer/get", configuration=cfg(
            pointer=f"/nodes/{sensor_node_idx}/globalMatrix",
            type=T("float4x4")
        ))
        inv_mat_node = add_node("math/inverse", values={"a": link(mat_node)})

        T("float4")
        cam_xyz = add_node("math/extract3", values={"a": link(cam_pos_node)})
        cam_h = add_node("math/combine4", values={
            "a": link(cam_xyz, "0"), "b": link(cam_xyz, "1"),
            "c": link(cam_xyz, "2"), "d": lit("float", 1.0)})
        local_pos_node = add_node("math/transform", values={"a": link(cam_h), "b": link(inv_mat_node)})

        extract_node = add_node("math/extract4", values={"a": link(local_pos_node)})
        abs_x = add_node("math/abs", values={"a": link(extract_node, "0")})
        abs_y = add_node("math/abs", values={"a": link(extract_node, "1")})
        abs_z = add_node("math/abs", values={"a": link(extract_node, "2")})
        le_x = add_node("math/le", values={"a": link(abs_x), "b": lit("float", 0.5)})
        le_y = add_node("math/le", values={"a": link(abs_y), "b": lit("float", 0.5)})
        le_z = add_node("math/le", values={"a": link(abs_z), "b": lit("float", 0.5)})
        and_xy = add_node("math/and", values={"a": link(le_x), "b": link(le_y)})
        is_inside = add_node("math/and", values={"a": link(and_xy), "b": link(le_z)})

        prev_inside = add_node("variable/get", configuration=cfg(variable=var_inside_idx))
        same_state = add_node("math/eq", values={"a": link(is_inside), "b": link(prev_inside)})
        has_changed = add_node("math/not", values={"a": link(same_state)})

        on_tick = add_node("event/onTick")
        branch_changed = add_node("flow/branch", values={"condition": link(has_changed)})
        connect(on_tick, branch_changed)

        set_inside = add_node("variable/set", configuration=cfg(variables=[var_inside_idx]),
                              values={str(var_inside_idx): link(is_inside)})
        connect(branch_changed, set_inside, "true")

        branch_state = add_node("flow/branch", values={"condition": link(is_inside)})
        connect(set_inside, branch_state)

        enter_actions = []
        exit_actions = []

        for dr in downstream:
            field = dr["fromField"]
            info = ts_info.get(dr["toNode"])
            target_node_idx = ctx.def_to_node_idx.get(dr["toNode"])

            if info is not None:
                if field in ('isActive', 'enterTime'):
                    enter_actions.extend(play_nodes(info["anim"], info["loop"], info["duration"]))
                if field in ('isActive', 'exitTime'):
                    exit_actions.append(stop_node(info["anim"]))
            elif target_node_idx is not None:
                if field in ('isActive', 'enterTime'):
                    enter_actions.append(set_visible_node(target_node_idx, True))
                if field in ('isActive', 'exitTime'):
                    exit_actions.append(set_visible_node(target_node_idx, False))

        flow_enter = [n for n in enter_actions if graph_nodes[n]["declaration"] != decl_idx.get(("math/Inf", None))]
        flow_exit = [n for n in exit_actions if graph_nodes[n]["declaration"] != decl_idx.get(("math/Inf", None))]

        if flow_enter:
            graph_nodes[branch_state].setdefault("flows", {})["true"] = {"node": flow_enter[0], "socket": "in"}
            chain(flow_enter[0], flow_enter[1:])

        if flow_exit:
            graph_nodes[branch_state].setdefault("flows", {})["false"] = {"node": flow_exit[0], "socket": "in"}
            chain(flow_exit[0], flow_exit[1:])

        def _track_targets(src_field, dst_fields):
            return [ctx.def_to_node_idx.get(dr["toNode"]) for dr in downstream
                    if dr["fromField"] == src_field and dr["toField"] in dst_fields
                    and ctx.def_to_node_idx.get(dr["toNode"]) is not None]

        pos_targets = _track_targets("position_changed", ("set_translation", "translation"))
        rot_targets = _track_targets("orientation_changed", ("set_rotation", "rotation"))

        if pos_targets or rot_targets:
            pos_vec = rot_get = None
            if pos_targets:
                size_v = [max(1e-6, float(v)) for v in (ps.get("size") or [1, 1, 1])]
                ctr_v = [float(v) for v in (ps.get("center") or [0, 0, 0])]
                comps = []
                for k in range(3):
                    mul_k = add_node("math/mul", values={"a": link(extract_node, str(k)), "b": lit("float", size_v[k])})
                    add_k = add_node("math/add", values={"a": link(mul_k), "b": lit("float", ctr_v[k])})
                    comps.append(add_k)
                pos_vec = add_node("math/combine3", values={"a": link(comps[0]), "b": link(comps[1]), "c": link(comps[2])})
            if rot_targets:
                rot_get = add_node("pointer/get", configuration=cfg(
                    pointer="/extensions/KHR_interactivity/activeCamera/rotation",
                    type=T("float4")))
            hud_tick = add_node("event/onTick")
            prev_flow = hud_tick
            for t_idx in pos_targets:
                st = add_node("pointer/set",
                              configuration=cfg(pointer=f"/nodes/{t_idx}/translation", type=T("float3")),
                              values={"value": link(pos_vec)})
                connect(prev_flow, st)
                prev_flow = st
            for t_idx in rot_targets:
                st = add_node("pointer/set",
                              configuration=cfg(pointer=f"/nodes/{t_idx}/rotation", type=T("float4")),
                              values={"value": link(rot_get)})
                connect(prev_flow, st)
                prev_flow = st

    # ViewpointTour autostart & interactive viewpoint table
    tour_anim_idx = anim_name_to_idx.get("Anim_ViewpointTour")
    if tour_anim_idx is not None and VIEWPOINT_TOUR_AUTOSTART:
        on_start_tour = add_node("event/onStart")
        tour_play_nodes = play_nodes(tour_anim_idx, loop=True)
        connect(on_start_tour, tour_play_nodes[-1])

    vt = ctx.vp_table
    if vt:
        N, base, cam_node = vt["count"], vt["base"], vt["camera_node"]
        dur = vt["duration"]

        def vlit(sig, comps):
            return {"type": T(sig), "value": list(comps)}

        ev_go = len(events)
        events.append({"id": "goToViewpoint",
                       "values": {"index": {"type": T("int"), "value": [0]}}})
        ev_next = len(events); events.append({"id": "nextViewpoint"})
        ev_prev = len(events); events.append({"id": "prevViewpoint"})
        cur_vp = get_or_create_var("current_viewpoint", "int", 0)

        recv      = add_node("event/receive", configuration=cfg(event=ev_go))
        stop_tour = stop_node(tour_anim_idx) if tour_anim_idx is not None else None
        idx       = add_node("math/clamp", values={"a": link(recv, "index"),
                                                   "b": lit("int", 0), "c": lit("int", N - 1)})
        vp_node   = add_node("math/add", values={"a": link(idx), "b": lit("int", base)})
        tgt_pos   = add_node("pointer/get", configuration=cfg(pointer="/nodes/[vp]/translation", type=T("float3")),
                             values={"vp": link(vp_node)})
        tgt_rot   = add_node("pointer/get", configuration=cfg(pointer="/nodes/[vp]/rotation", type=T("float4")),
                             values={"vp": link(vp_node)})
        cam_rot   = add_node("pointer/get", configuration=cfg(pointer=f"/nodes/{cam_node}/rotation", type=T("float4")))
        dot_      = add_node("math/dot", values={"a": link(cam_rot), "b": link(tgt_rot)})
        flip      = add_node("math/lt", values={"a": link(dot_), "b": lit("float", 0.0)})
        neg_rot   = add_node("math/neg", values={"a": link(tgt_rot)})
        sel_rot   = add_node("math/select", values={"condition": link(flip), "a": link(neg_rot), "b": link(tgt_rot)})

        ease = {"duration": lit("float", dur),
                "p1": vlit("float2", [0.42, 0.0]), "p2": vlit("float2", [0.58, 1.0])}
        i_pos = add_node("pointer/interpolate",
                         configuration=cfg(pointer=f"/nodes/{cam_node}/translation", type=T("float3")),
                         values=dict(ease, value=link(tgt_pos)))
        i_rot = add_node("pointer/interpolate",
                         configuration=cfg(pointer=f"/nodes/{cam_node}/rotation", type=T("float4")),
                         values=dict(ease, value=link(sel_rot)))
        if stop_tour is not None:
            connect(recv, stop_tour)
            connect(stop_tour, i_pos)
        else:
            connect(recv, i_pos)
        connect(i_pos, i_rot)
        last = i_rot
        if vt["fov_varies"]:
            tgt_scl = add_node("pointer/get", configuration=cfg(pointer="/nodes/[vp]/scale", type=T("float3")),
                               values={"vp": link(vp_node)})
            scl_xyz = add_node("math/extract3", values={"a": link(tgt_scl)})
            i_fov = add_node("pointer/interpolate",
                             configuration=cfg(pointer=f"/cameras/{vt['camera']}/perspective/yfov", type=T("float")),
                             values=dict(ease, value=link(scl_xyz, "0")))
            connect(last, i_fov)
            last = i_fov
        set_cur = add_node("variable/set", configuration=cfg(variables=[cur_vp]),
                           values={str(cur_vp): link(idx)})
        connect(last, set_cur)

        for ev, step in ((ev_next, 1), (ev_prev, N - 1)):
            r_ = add_node("event/receive", configuration=cfg(event=ev))
            g_ = add_node("variable/get", configuration=cfg(variable=cur_vp))
            a_ = add_node("math/add", values={"a": link(g_), "b": lit("int", step)})
            m_ = add_node("math/rem", values={"a": link(a_), "b": lit("int", N)})
            s_ = add_node("event/send", configuration=cfg(event=ev_go), values={"index": link(m_)})
            connect(r_, s_)

        if tour_anim_idx is not None:
            ev_tour = len(events); events.append({"id": "startViewpointTour"})
            r_tour = add_node("event/receive", configuration=cfg(event=ev_tour))
            t_nodes = play_nodes(tour_anim_idx, loop=True)
            connect(r_tour, t_nodes[-1])

        for r in all_routes:
            if r["toField"] not in ('set_bind', 'bind') or r["fromField"] not in ('touchTime', 'isActive'):
                continue
            trig = ctx.def_to_node_idx.get(r["fromNode"])
            vp_no = vt["node_to_vp"].get(ctx.def_to_node_idx.get(r["toNode"]))
            if trig is None or vp_no is None:
                continue
            sel_ = on_select(trig)
            snd_ = add_node("event/send", configuration=cfg(event=ev_go), values={"index": lit("int", vp_no)})
            connect(sel_, snd_)

    # Real cycleTime clock handlers (fire at t=0 and every cycleInterval seconds)
    for ts_key in sorted(clock_cycle_ts):
        meta = all_ts_meta[ts_key]
        tv = ensure_ts_vars(ts_key)
        tick_c = add_node("event/onTick")
        t_now = link(tick_c, "timeSinceStart")
        v_en  = add_node("variable/get", configuration=cfg(variable=tv["enabled"]))
        v_act = add_node("variable/get", configuration=cfg(variable=tv["active"]))
        v_nxt = add_node("variable/get", configuration=cfg(variable=tv["next_cycle"]))
        is_run = add_node("math/and", values={"a": link(v_en), "b": link(v_act)})
        is_due = add_node("math/ge", values={"a": t_now, "b": link(v_nxt)})
        fire   = add_node("math/and", values={"a": link(is_run), "b": link(is_due)})
        br_cyc = add_node("flow/branch", values={"condition": link(fire)})
        connect(tick_c, br_cyc)

        cyc_fc = _FlowChain()
        if meta["loop"]:
            next_t = add_node("math/add", values={"a": t_now, "b": lit("float", meta["cycle"])})
            cyc_fc.append_node(_set_var_expr(tv["next_cycle"], link(next_t)))
        else:
            cyc_fc.append_node(_set_var_expr(tv["active"], lit("bool", False)))

        _emit_bool_actions(ts_key, 'cycleTime', True, t_now, cyc_fc, set())
        _emit_bool_actions(ts_key, 'time', True, t_now, cyc_fc, set())
        cyc_fc.attach_after(br_cyc, "true")

    # BooleanSequencer fraction handlers (evaluate step table on driving clock fraction)
    seen_seq_pairs = set()
    for ts_key, seq_key in seq_fraction_links:
        if (ts_key, seq_key) in seen_seq_pairs:
            continue
        seen_seq_pairs.add((ts_key, seq_key))
        meta = all_ts_meta[ts_key]
        tv = ensure_ts_vars(ts_key)
        collapsed = bool_seqs[seq_key]["collapsed"]
        safe = re.sub(r'\W+', '_', f"{ts_key}__{seq_key}")
        v_init_id = get_or_create_var(f"seq_init_{safe}", "bool", False)
        v_prev_id = get_or_create_var(f"seq_prev_{safe}", "bool", False)

        tick_s = add_node("event/onTick")
        t_now  = link(tick_s, "timeSinceStart")
        v_en   = add_node("variable/get", configuration=cfg(variable=tv["enabled"]))
        v_act  = add_node("variable/get", configuration=cfg(variable=tv["active"]))
        v_c0   = add_node("variable/get", configuration=cfg(variable=tv["cycle_start"]))
        v_init = add_node("variable/get", configuration=cfg(variable=v_init_id))
        v_prev = add_node("variable/get", configuration=cfg(variable=v_prev_id))

        is_run  = add_node("math/and", values={"a": link(v_en), "b": link(v_act)})
        local_t = add_node("math/sub", values={"a": t_now, "b": link(v_c0)})
        if meta["loop"]:
            phase = add_node("math/rem", values={"a": link(local_t), "b": lit("float", meta["cycle"])})
        else:
            phase = add_node("math/clamp", values={"a": link(local_t), "b": lit("float", 0.0), "c": lit("float", meta["cycle"])})
        frac = add_node("math/div", values={"a": link(phase), "b": lit("float", meta["cycle"])})

        cur_expr = lit("bool", bool(collapsed[0][1]))
        for k_i, v_i in collapsed[1:]:
            cond_n = add_node("math/ge", values={"a": link(frac), "b": lit("float", float(k_i))})
            sel_n  = add_node("math/select", values={
                "condition": link(cond_n),
                "a": lit("bool", bool(v_i)),
                "b": cur_expr,
            })
            cur_expr = link(sel_n)

        not_init = add_node("math/not", values={"a": link(v_init)})
        same_val = add_node("math/eq",  values={"a": cur_expr, "b": link(v_prev)})
        diff_val = add_node("math/not", values={"a": link(same_val)})
        changed  = add_node("math/or",  values={"a": link(not_init), "b": link(diff_val)})
        should_f = add_node("math/and", values={"a": link(is_run), "b": link(changed)})
        br_chg   = add_node("flow/branch", values={"condition": link(should_f)})
        connect(tick_s, br_chg)

        set_init = _set_var_expr(v_init_id, lit("bool", True))
        set_prev = _set_var_expr(v_prev_id, cur_expr)
        br_val   = add_node("flow/branch", values={"condition": cur_expr})
        connect(br_chg, set_init, "true")
        connect(set_init, set_prev)
        connect(set_prev, br_val)

        t_fc, f_fc = _FlowChain(), _FlowChain()
        _emit_bool_actions(seq_key, 'value_changed', True, t_now, t_fc, set())
        _emit_bool_actions(seq_key, 'value', True, t_now, t_fc, set())
        _emit_bool_actions(seq_key, 'value_changed', False, t_now, f_fc, set())
        _emit_bool_actions(seq_key, 'value', False, t_now, f_fc, set())
        t_fc.attach_after(br_val, "true")
        f_fc.attach_after(br_val, "false")

    # Non-looping isActive -> done chaining
    ts_chain_done = set()
    for r in all_routes:
        if r["fromField"] != 'isActive' or r["fromNode"] == r["toNode"]:
            continue
        src, dst = ts_info.get(r["fromNode"]), ts_info.get(r["toNode"])
        if src is None or dst is None or src["loop"]:
            continue
        if r["toField"] not in START_FIELDS and r["toField"] not in EN_FIELDS:
            continue
        key = (r["fromNode"], r["toNode"], r["fromField"])
        if key in ts_chain_done:
            continue
        ts_chain_done.add(key)
        for s_node in list(anim_starts.get(src["anim"], [])):
            res_nodes = play_nodes(dst["anim"], dst["loop"], dst["duration"])
            connect(s_node, res_nodes[-1], "done")

    if graph_nodes and ctx.particle_anim_names:
        for anim_name in ctx.particle_anim_names:
            anim_idx = anim_name_to_idx.get(anim_name)
            if anim_idx is not None:
                on_start = add_node("event/onStart")
                res_nodes = play_nodes(anim_idx, loop=True)
                connect(on_start, res_nodes[-1])

    if not graph_nodes:
        return None

    graph_dict = {
        "types": types,
        "declarations": declarations,
        "nodes": graph_nodes
    }
    if events:
        graph_dict["events"] = events
    if variables:
        graph_dict["variables"] = variables

    return {
        "graph": 0,
        "graphs": [graph_dict]
    }

def _interactivity_extensions_used(gltf_dict, interactivity_data):
    used = ["KHR_interactivity"]
    graph_json = json.dumps(interactivity_data)
    for g in interactivity_data["graphs"]:
        for d in g.get("declarations", []):
            if d.get("extension") and d["extension"] not in used:
                used.append(d["extension"])
    if "KHR_node_visibility" in graph_json and "KHR_node_visibility" not in used:
        used.append("KHR_node_visibility")
    for n in gltf_dict.get("nodes", []):
        for ext in (n.get("extensions") or {}):
            if ext.startswith("KHR_node_") and ext not in used:
                used.append(ext)
    return used

# ---------------------------------------------------------------------------
# H-Anim Skinning & Inverse Bind Matrix Evaluation
# ---------------------------------------------------------------------------

def build_skins(ctx):
    gltf = ctx.gltf
    bin_blob = ctx.bin_blob

    for scope, cname, entries in ctx.orphan_shapes:
        owner = next((g for g in ctx.skin_groups if cname and g.scope is scope and g.skincoord_name == cname), None)
        if owner is not None:
            owner.meshes.extend(entries)

    world_mats = compute_world_matrices(gltf.nodes)
    skinned_nodes = []
    skinned_prims = set()

    for g in ctx.skin_groups:
        if not g.joint_skinning: continue

        joint_defs = sorted(g.joint_skinning.keys(), key=lambda d: ctx.def_to_node_idx.get(d, 999999))
        joint_node_indices, joint_order = [], {}
        for d in joint_defs:
            if d in ctx.def_to_node_idx:
                joint_order[d] = len(joint_node_indices)
                joint_node_indices.append(ctx.def_to_node_idx[d])
        if not joint_node_indices: continue
        print(f"  INFO: HAnim skinning '{g.name}': {len(joint_node_indices)} joints, {len(g.meshes)} skin primitive(s)")

        per_vertex = {}
        for j_def, infl in g.joint_skinning.items():
            if j_def not in joint_order: continue
            for coord_idx, weight in infl:
                if weight > 1e-6:
                    per_vertex.setdefault(coord_idx, []).append((joint_order[j_def], float(weight)))

        for v in per_vertex.values():
            if not v: continue
            v.sort(key=lambda x: x[1], reverse=True)
            if len(v) > 4: v[:] = v[:4]
            total = sum(w for _, w in v)
            if total > 0.0:
                for i in range(len(v)): v[i] = (v[i][0], v[i][1] / total)
            else:
                v[:] = [(0, 1.0)]

        humanoid_world = world_mats[g.inner_idx].astype(np.float64)
        ibms = []
        for j in joint_node_indices:
            m = np.linalg.pinv(world_mats[j].astype(np.float64)) @ humanoid_world
            m[np.abs(m) < 1e-6] = 0.0
            m[3, :3] = 0.0
            m[3, 3] = 1.0
            ibms.append(m.T.flatten())

        ibm_array = np.array(ibms, dtype=np.float32)
        ibm_array[np.abs(ibm_array) < 1e-6] = 0.0
        ibm_acc = add_accessor(gltf, bin_blob, ibm_array, MAT4, FLOAT, target=None)

        gltf.skins.append(Skin(name=g.name, joints=joint_node_indices, inverseBindMatrices=ibm_acc))
        skin_idx = len(gltf.skins) - 1

        for mesh_idx, prim_local_idx, p_indices_list in g.meshes:
            if (mesh_idx, prim_local_idx) not in skinned_prims:
                skinned_prims.add((mesh_idx, prim_local_idx))
                prim = gltf.meshes[mesh_idx].primitives[prim_local_idx]
                if isinstance(prim, dict):
                    prim_attrs = prim.setdefault("attributes", {})
                else:
                    if getattr(prim, 'attributes', None) is None:
                        prim.attributes = {}
                    prim_attrs = prim.attributes

                num_verts = len(p_indices_list)
                joints_data = np.zeros((num_verts, 4), dtype=np.uint16)
                weights_data = np.zeros((num_verts, 4), dtype=np.float32)

                for v in range(num_verts):
                    infs = per_vertex.get(p_indices_list[v])
                    if infs:
                        infs = [x for x in infs if x[1] > 1e-6]
                        infs.sort(key=lambda x: x[1], reverse=True)
                        k_max = min(len(infs), 4)
                        w_sum = sum(infs[k][1] for k in range(k_max))
                        if w_sum > 0.0:
                            for k in range(k_max):
                                joints_data[v, k] = infs[k][0]
                                weights_data[v, k] = max(0.0, float(infs[k][1]) / w_sum)
                        else:
                            joints_data[v, 0], weights_data[v, 0] = 0, 1.0
                    else:
                        joints_data[v, 0], weights_data[v, 0] = 0, 1.0

                weights_data = np.maximum(0.0, weights_data)
                row_sums = weights_data.sum(axis=1)
                bad_rows = (row_sums <= 1e-7)
                weights_data[bad_rows] = [1.0, 0.0, 0.0, 0.0]
                joints_data[bad_rows, 0] = 0

                good_rows = ~bad_rows
                weights_data[good_rows] /= row_sums[good_rows, np.newaxis]

                row_diffs = 1.0 - weights_data.sum(axis=1)
                max_cols = np.argmax(weights_data, axis=1)
                weights_data[np.arange(num_verts), max_cols] += row_diffs
                weights_data = np.clip(weights_data, 0.0, 1.0).astype(np.float32)

                j_acc = add_accessor(gltf, bin_blob, joints_data, VEC4, UNSIGNED_SHORT, target=ARRAY_BUFFER)
                w_acc = add_accessor(gltf, bin_blob, weights_data, VEC4, FLOAT, target=ARRAY_BUFFER)

                if isinstance(prim_attrs, dict):
                    prim_attrs["JOINTS_0"] = j_acc
                    prim_attrs["WEIGHTS_0"] = w_acc
                else:
                    setattr(prim_attrs, "JOINTS_0", j_acc)
                    setattr(prim_attrs, "WEIGHTS_0", w_acc)

            target_nodes = ctx.mesh_to_nodes.get(mesh_idx) or (
                [ctx.mesh_to_node[mesh_idx]] if mesh_idx in ctx.mesh_to_node else []
            )
            for node_idx in target_nodes:
                gltf.nodes[node_idx].skin = skin_idx
                if node_idx not in skinned_nodes:
                    skinned_nodes.append(node_idx)

    if skinned_nodes:
        parent_of = {c: i for i, n in enumerate(gltf.nodes) for c in (n.children or [])}
        root_node = gltf.nodes[0]
        if root_node.children is None: root_node.children = []
        for n_idx in skinned_nodes:
            node = gltf.nodes[n_idx]
            node.translation, node.rotation, node.scale = [0.0, 0.0, 0.0], [0.0, 0.0, 0.0, 1.0], [1.0, 1.0, 1.0]
            old = parent_of.get(n_idx)
            if old is not None and gltf.nodes[old].children and n_idx in gltf.nodes[old].children:
                gltf.nodes[old].children.remove(n_idx)
            if n_idx not in root_node.children:
                root_node.children.append(n_idx)

# ---------------------------------------------------------------------------
# Conversion Driver & Route Pre-population
# ---------------------------------------------------------------------------

def rebuild_global_routes(ctx):
    """Run once every Inline has been loaded: IMPORTed names could not be resolved
    when a scope's ROUTEs were first registered (its Inlines did not exist yet)."""
    ctx.global_forward_routes.clear()
    ctx.global_inverse_routes.clear()
    ctx.import_report.clear()
    for sc in ctx.scopes:
        imp_els = _build_import_elements(sc, ctx)
        for imp in sc.root.iter('IMPORT'):
            inline_def = (imp.get('inlineDEF') or '').strip()
            exported_name = (imp.get('exportedDEF') or imp.get('importedDEF') or '').strip()
            alias = (imp.get('AS') or exported_name).strip()
            if alias in imp_els:
                ctx.import_report.append({
                    'file': sc.filename, 'inlineDEF': inline_def,
                    'exportedDEF': exported_name, 'AS': alias,
                    'status': 'RESOLVED', 'target': imp_els[alias][2],
                })
            else:
                reason = ('Inline not loaded' if inline_def not in sc.inline_children
                          else 'exportedDEF/DEF not found in child')
                ctx.import_report.append({
                    'file': sc.filename, 'inlineDEF': inline_def,
                    'exportedDEF': exported_name, 'AS': alias,
                    'status': 'FAILED', 'target': reason,
                })
        populate_scope_routes(sc, ctx)

def populate_scope_routes(scope, ctx):
    try:
        _imp_els = _build_import_elements(scope, ctx)
    except Exception:
        _imp_els = {}
    for r in scope.root.iter('ROUTE'):
        f_name = (r.get('fromNode') or '').strip()
        f_field = (r.get('fromField') or '').strip()
        t_name = (r.get('toNode') or '').strip()
        t_field = (r.get('toField') or '').strip()
        if not f_name or not t_name or not f_field or not t_field:
            continue

        # Prefer IMPORT alias table before local def_map (matches X3D scoping)
        f_el = _imp_els[f_name][0] if f_name in _imp_els else scope.def_map.get(f_name)
        t_el = _imp_els[t_name][0] if t_name in _imp_els else scope.def_map.get(t_name)

        if f_el is None:
            for s in ctx.scopes:
                if f_name in s.def_map:
                    f_el = s.def_map[f_name]
                    break
        if t_el is None:
            for s in ctx.scopes:
                if t_name in s.def_map:
                    t_el = s.def_map[t_name]
                    break

        if f_el is None or t_el is None:
            continue

        ctx.global_forward_routes.setdefault((id(f_el), f_field), []).append((t_el, t_field))
        ctx.global_inverse_routes.setdefault((id(t_el), t_field), []).append((f_el, f_field))

        alt_t = t_field[4:] if t_field.startswith('set_') else 'set_' + t_field
        ctx.global_inverse_routes.setdefault((id(t_el), alt_t), []).append((f_el, f_field))

        ctx.global_forward_routes.setdefault((f_name, f_field), []).append((t_el, t_field))
        ctx.global_inverse_routes.setdefault((t_name, t_field), []).append((f_el, f_field))
        ctx.global_inverse_routes.setdefault((t_name, alt_t), []).append((f_el, f_field))

def print_reports(ctx):
    inl = ctx.inlines
    print("\n  ---- Inline report ----")
    if not inl: print("  No Inline nodes encountered.")
    else:
        by = lambda s: sum(1 for r in inl if r['status'] == s)
        print(f"  Inline nodes encountered: {len(inl)} (loaded {by('LOADED')}, skipped {by('SKIPPED')}, failed {by('FAILED')})")

    if ctx.import_report:
        print("\n  ---- IMPORT/EXPORT report ----")
        for rec in ctx.import_report:
            print(f"    [{rec['status']:<8}] {rec['file']}: {rec['inlineDEF']}.{rec['exportedDEF']} AS {rec['AS']} -> {rec['target']}")

    joint_nodes = set(ctx.joint_name_to_node_idx.values())
    if joint_nodes:
        j_rot_channels = sum(
            1 for a in ctx.gltf.animations for ch in (a.channels or [])
            if ch.target and ch.target.node in joint_nodes and ch.target.path == 'rotation'
        )
        print("\n  ---- HAnimJoint animation report ----")
        print(f"    HAnimJoint rotation channels emitted: {j_rot_channels} (across {len(ctx.gltf.animations)} animation(s))")

    if ctx.logic_warnings:
        print("\n  ---- Logic / sequencing warnings ----")
        for w in ctx.logic_warnings:
            print(f"    WARNING: {w}")

    print("\n  ---- Unhandled X3D nodes ----")
    if not ctx.unhandled: print("  None - all encountered nodes were handled.")
    else:
        for tag, v in sorted(ctx.unhandled.items(), key=lambda kv: (-kv[1]['count'], kv[0])):
            print(f"    {tag:<28} x{v['count']:<4} {' | '.join(v['reasons'])}")
    print()

def convert_x3d_to_glb(x3d_filepath, glb_filepath, bone_mode=None):
    print(f"\nConverting: {x3d_filepath}")
    _TT_MATERIALS.clear()
    is_remote_main = _is_remote(x3d_filepath)
    main_path = x3d_filepath if is_remote_main else os.path.abspath(x3d_filepath)
    _configure_allowed_roots(main_path)
    try:
        raw_bytes, main_path = _read_x3d_bytes_with_url(main_path)
        try:
            root = _safe_fromstring(raw_bytes)
        except ET.ParseError:
            text = raw_bytes.decode('utf-8', errors='replace')
            text = re.sub(r'<\?xml[^>]+encoding=["\'][^"\']+["\'][^>]*\?>', '<?xml version="1.0"?>', text, count=1)
            root = _safe_fromstring(text.encode('utf-8'))
        strip_namespaces(root)
    except Exception as e:
        print(f"  ERROR parsing X3D: {e}"); return None

    bin_blob = bytearray()
    gltf = GLTF2(
        asset=Asset(generator="X3D-to-GLB Advanced Converter merged12 + ViewpointTour / Remote URL / GLB Inline / PixelTexture / Fog / ParticleSystem / KHR_audio_emitter / USE instancing / Multi-level IMPORT-EXPORT / BooleanSequencer & cycleTime", version="2.0"),
        scene=0, scenes=[Scene(nodes=[0])], nodes=[Node(name="WorldRoot", children=[])],
        meshes=[], animations=[], accessors=[], materials=[], bufferViews=[], buffers=[], cameras=[], images=[], textures=[], skins=[]
    )
    ctx = ConvertCtx(gltf, bin_blob)
    ctx.bone_mode = _detect_bone_mode(main_path, root, bone_mode)
    if ctx.bone_mode: print("  Bone mode: ON (interactive bone selection)")

    head = root.find('head')
    if head is not None:
        extras = {m.get('name'): m.get('content') for m in head.findall('meta') if m.get('name') and m.get('content')}
        for m in head:
            if m.tag.startswith('Metadata'):
                k, v = parse_metadata_node(m)
                extras[k] = v
        if extras: gltf.asset.extras = {"X3D_Metadata": extras}

    scene = root.find('Scene')
    scene_root = scene if scene is not None else root
    main_base = _base_of(main_path)
    main_name = (os.path.basename(urllib.parse.urlparse(main_path).path) or 'scene.x3d') if is_remote_main else os.path.basename(main_path)
    main_scope = Scope(root, scene_root, main_base, '', main_name)
    ctx.scopes.append(main_scope)
    ctx.load_stack.append(main_path)

    populate_scope_routes(main_scope, ctx)

    if ctx.bone_mode:
        _setup_bone_scene(ctx, main_scope, main_path)
    else:
        if main_scope.unit_scale != 1.0:
            gltf.nodes[0].scale = [main_scope.unit_scale, main_scope.unit_scale, main_scope.unit_scale]
        traverse_x3d_node(main_scope.content, 0, ctx, main_scope, None)

    rebuild_global_routes(ctx)

    for scope in list(ctx.scopes):
        convert_hanim_motions(scope, gltf, bin_blob, ctx.def_to_node_idx, ctx.node_to_center, prefix=scope.prefix, ctx=ctx)

    convert_animations(ctx)

    propagate_animations_to_clones(ctx)

    convert_sequenced_viewpoints(ctx)

    if ctx.bone_mode:
        _finalize_bone_pick_targets(ctx)
        _place_bone_camera(ctx)

    generate_viewpoint_table(ctx)

    if ctx.bone_mode:
        generate_bone_focus_animations(ctx)

    finalize_audio_bindings(ctx)

    build_skins(ctx)
    instance_skins_for_clones(ctx)

    if len(bin_blob) == 0: bin_blob.extend(b'\x00' * 4)
    gltf_dict = to_plain(gltf)
    if ctx.mat_list: gltf_dict['materials'] = ctx.mat_list

    for mesh_plain, mesh_obj in zip(gltf_dict.get('meshes', []), gltf.meshes):
        mesh_plain['primitives'] = [
            to_plain(p) for p in mesh_obj.primitives
            if (isinstance(p, dict) and p.get('attributes')) or getattr(p, 'attributes', None)
        ]
        if hasattr(mesh_obj, 'weights') and mesh_obj.weights:
            mesh_plain['weights'] = to_plain(mesh_obj.weights)

    if ctx.fogs:
        scene0 = gltf_dict['scenes'][0]
        scene0.setdefault('extras', {})['x3d_fog'] = ctx.fogs[0]
        if len(ctx.fogs) > 1:
            scene0['extras']['x3d_fogs'] = ctx.fogs

    if ctx.layers:
        active_layer_idx = 0
        layer_order = [l['order'] for l in ctx.layers]
        if ctx.layer_sets:
            active_layer_idx = ctx.layer_sets[0].get('activeLayer', 0)
            if ctx.layer_sets[0].get('order'):
                layer_order = ctx.layer_sets[0]['order']

        scene0 = gltf_dict['scenes'][0]
        if 'extras' not in scene0: scene0['extras'] = {}
        scene0['extras']['x3d_layerSet'] = {"order": layer_order, "activeLayer": active_layer_idx}

        for layer in ctx.layers:
            gltf_dict['scenes'].append({
                "name": layer['name'],
                "nodes": [layer['node_idx']],
                "extras": {
                    "x3d_layer": {
                        "isPickable": layer['isPickable'],
                        "order": layer['order']
                    },
                    "renderingGroupId": layer['order']
                }
            })

        for layer in ctx.layers:
            gid = layer['order']
            pickable = layer['isPickable']
            stack = [layer['node_idx']]
            while stack:
                curr_idx = stack.pop()
                if 0 <= curr_idx < len(gltf_dict['nodes']):
                    n_dict = gltf_dict['nodes'][curr_idx]
                    n_dict.setdefault('extras', {})['renderingGroupId'] = gid
                    if not pickable:
                        exts = n_dict.setdefault('extensions', {})
                        exts.setdefault('KHR_node_selectability', {})['selectable'] = False
                        exts.setdefault('KHR_node_hoverability', {})['hoverable'] = False
                    for ch in n_dict.get('children', []):
                        stack.append(ch)

    for anim_dict in gltf_dict.get('animations', []):
        dur = anim_dict.get('extras', {}).get('duration', 1.0)
        anim_dict.setdefault('extensions', {})['KHR_interactivity'] = {"maxTime": dur}

    lights, light_nodes = list(ctx.inline_lights), []
    for scope in ([sc for sc in ctx.scopes if sc.prefix == ''] if ctx.bone_mode else ctx.scopes):
        def _get_or_add_light(el, make_data):
            use_name = el.get('USE')
            if use_name and (scope.prefix + use_name) in ctx.def_to_light_idx:
                return ctx.def_to_light_idx[scope.prefix + use_name]
            l_idx = len(lights)
            lights.append(make_data())
            if el.get('DEF'):
                ctx.def_to_light_idx[scope.prefix + el.get('DEF')] = l_idx
            return l_idx

        for dlight in scope.root.findall('.//DirectionalLight'):
            src_dl = scope.def_map.get(dlight.get('USE'), dlight) if dlight.get('USE') else dlight
            if src_dl.get('on', 'true').lower() in ('false', '0'): continue
            l_idx = _get_or_add_light(dlight, lambda: {"type": "directional", "color": parse_array(src_dl.get('color', '1 1 1')), "intensity": float(src_dl.get('intensity', '1.0'))})
            node = {"name": scope.prefix + (dlight.get('DEF') or dlight.get('USE') or f"DirLight_{l_idx}"), "extensions": {"KHR_lights_punctual": {"light": l_idx}}}
            rot = dir_to_quat(parse_array(src_dl.get('direction', '0 0 -1')))
            if rot != [0, 0, 0, 1]: node["rotation"] = rot
            light_nodes.append(node)
        for plight in scope.root.findall('.//PointLight'):
            src_pl = scope.def_map.get(plight.get('USE'), plight) if plight.get('USE') else plight
            if src_pl.get('on', 'true').lower() in ('false', '0'): continue
            l_idx = _get_or_add_light(plight, lambda: {"type": "point", "color": parse_array(src_pl.get('color', '1 1 1')), "intensity": float(src_pl.get('intensity', '1.0'))})
            node = {"name": scope.prefix + (plight.get('DEF') or plight.get('USE') or f"PtLight_{l_idx}"), "translation": parse_array(src_pl.get('location', '0 0 0')), "extensions": {"KHR_lights_punctual": {"light": l_idx}}}
            light_nodes.append(node)
        for slight in scope.root.findall('.//SpotLight'):
            src_sl = scope.def_map.get(slight.get('USE'), slight) if slight.get('USE') else slight
            if src_sl.get('on', 'true').lower() in ('false', '0'): continue
            beam_w = float(src_sl.get('beamWidth', '0.785398'))
            cutoff = float(src_sl.get('cutOffAngle', '1.570796'))
            outer = min(math.pi / 2.0, max(1e-4, max(beam_w, cutoff)))
            inner = min(outer, max(0.0, min(beam_w, cutoff)))
            radius = float(src_sl.get('radius', '100'))
            light_data = {
                "type": "spot",
                "color": parse_array(src_sl.get('color', '1 1 1')),
                "intensity": float(src_sl.get('intensity', '1.0')),
                "spot": {
                    "innerConeAngle": inner,
                    "outerConeAngle": outer
                }
            }
            if radius > 0: light_data["range"] = radius
            light_lambda = lambda: light_data
            l_idx = _get_or_add_light(slight, light_lambda)
            node = {"name": scope.prefix + (slight.get('DEF') or slight.get('USE') or f"SpotLight_{l_idx}"), "translation": parse_array(src_sl.get('location', '0 0 0')), "extensions": {"KHR_lights_punctual": {"light": l_idx}}}
            rot = dir_to_quat(parse_array(src_sl.get('direction', '0 0 -1')))
            if rot != [0, 0, 0, 1]: node["rotation"] = rot
            light_nodes.append(node)

    if lights:
        gltf_dict.setdefault('extensionsUsed', [])
        if 'KHR_lights_punctual' not in gltf_dict['extensionsUsed']:
            gltf_dict['extensionsUsed'].append('KHR_lights_punctual')
        gltf_dict.setdefault('extensions', {})['KHR_lights_punctual'] = {"lights": lights}
        if light_nodes:
            start_idx = len(gltf_dict.get('nodes', []))
            gltf_dict['nodes'].extend(light_nodes)
            gltf_dict['nodes'][0].setdefault('children', []).extend(range(start_idx, start_idx + len(light_nodes)))

    if ctx.audio_data or ctx.audio_sources or ctx.audio_emitters:
        gltf_dict.setdefault('extensionsUsed', [])
        if 'KHR_audio_emitter' not in gltf_dict['extensionsUsed']:
            gltf_dict['extensionsUsed'].append('KHR_audio_emitter')
        gltf_dict.setdefault('extensions', {})['KHR_audio_emitter'] = {
            "audio": ctx.audio_data,
            "sources": ctx.audio_sources,
            "emitters": ctx.audio_emitters,
        }
        if ctx.global_audio_emitters:
            gltf_dict['scenes'][0].setdefault('extensions', {})['KHR_audio_emitter'] = {
                "emitters": ctx.global_audio_emitters
            }

    for ext in ctx.inline_extensions_used:
        gltf_dict.setdefault('extensionsUsed', [])
        if ext not in gltf_dict['extensionsUsed']:
            gltf_dict['extensionsUsed'].append(ext)
    for ext in ctx.inline_extensions_required:
        gltf_dict.setdefault('extensionsRequired', [])
        if ext not in gltf_dict['extensionsRequired']:
            gltf_dict['extensionsRequired'].append(ext)

    for mat in gltf_dict.get('materials', []):
        base_tex = mat.get('pbrMetallicRoughness', {}).get('baseColorTexture')
        if base_tex and 'KHR_texture_transform' in base_tex.get('extensions', {}):
            gltf_dict.setdefault('extensionsUsed', [])
            if 'KHR_texture_transform' not in gltf_dict['extensionsUsed']:
                gltf_dict['extensionsUsed'].append('KHR_texture_transform')
            break

    if any(ch.get('target', {}).get('path') == 'pointer'
           for a in gltf_dict.get('animations', []) for ch in a.get('channels', [])):
        gltf_dict.setdefault('extensionsUsed', [])
        if 'KHR_animation_pointer' not in gltf_dict['extensionsUsed']:
            gltf_dict['extensionsUsed'].append('KHR_animation_pointer')

    materials_with_textures = set()
    for m_i, m in enumerate(gltf_dict.get('materials', [])):
        pbr = m.get('pbrMetallicRoughness', {})
        if 'baseColorTexture' in pbr or 'metallicRoughnessTexture' in pbr or 'normalTexture' in m or 'occlusionTexture' in m or 'emissiveTexture' in m:
            materials_with_textures.add(m_i)

    for mesh in gltf_dict.get('meshes', []):
        for prim in mesh.get('primitives', []):
            if 'KHR_draco_mesh_compression' in (prim.get('extensions') or {}):
                continue
            mat_idx = prim.get('material')
            if mat_idx is not None and mat_idx in materials_with_textures:
                attrs = prim.setdefault('attributes', {})
                if 'TEXCOORD_0' not in attrs:
                    pos_acc_idx = attrs.get('POSITION')
                    if pos_acc_idx is not None and pos_acc_idx < len(gltf.accessors):
                        count = gltf.accessors[pos_acc_idx].count
                        dummy_uvs = np.zeros((count, 2), dtype=np.float32)
                        uv_acc = add_accessor(gltf, bin_blob, dummy_uvs, VEC2, FLOAT, target=ARRAY_BUFFER)
                        attrs['TEXCOORD_0'] = uv_acc

    interactivity_data = build_khr_interactivity(ctx)
    if interactivity_data:
        gltf_dict.setdefault('extensions', {})['KHR_interactivity'] = interactivity_data
        for ext in _interactivity_extensions_used(gltf_dict, interactivity_data):
            gltf_dict.setdefault('extensionsUsed', [])
            if ext not in gltf_dict['extensionsUsed']:
                gltf_dict['extensionsUsed'].append(ext)

    write_glb(gltf_dict, bin_blob, glb_filepath)
    size_kb = os.path.getsize(glb_filepath) / 1024
    print(f"  OK: {glb_filepath} ({size_kb:.1f} KB) | nodes={len(gltf_dict.get('nodes', []))} | meshes={len(gltf_dict.get('meshes', []))} | animations={len(gltf_dict.get('animations', []))} | skins={len(gltf_dict.get('skins', []))}")
    if ctx.audio_emitters:
        print(f"  Audio (KHR_audio_emitter): {len(ctx.audio_data)} audio clip(s), {len(ctx.audio_sources)} source(s), {len(ctx.audio_emitters)} emitter(s)")
    if ctx.bone_mode:
        pick = sum(1 for b in ctx.interactive_bones if b.get('pickable'))
        print(f"  Bones: {len(ctx.interactive_bones)} (selectable: {pick}, empty: {len(ctx.interactive_bones) - pick})")
    if ctx.invisible_skipped:
        print(f"  Skipped {ctx.invisible_skipped} visible=\"false\" node(s)")
    print_reports(ctx)
    return {'inlines': ctx.inlines, 'unhandled': ctx.unhandled}

if __name__ == "__main__":
    import sys
    flags = {a for a in sys.argv[1:] if a.startswith('--')}
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    override = True if '--bones' in flags else (False if '--no-bones' in flags else None)
    if '--keep-vp-cameras' in flags: KEEP_VIEWPOINT_CAMERAS = True
    if '--no-vp-tour' in flags: VIEWPOINT_TOUR = False
    if '--no-vp-tour-first' in flags: VIEWPOINT_TOUR_FIRST = False
    if '--no-vp-tour-autostart' in flags: VIEWPOINT_TOUR_AUTOSTART = False
    if '--no-remote' in flags: ALLOW_REMOTE = False
    for _a in sorted(flags):
        if _a.startswith('--allow-root='): EXTRA_ALLOWED_ROOTS.append(_a.split('=', 1)[1])
        elif _a.startswith('--vp-hold='): VIEWPOINT_HOLD_SECONDS = max(0.0, float(_a.split('=', 1)[1]))
        elif _a.startswith('--vp-transition='): VIEWPOINT_TRANSITION_SECONDS = max(0.0, float(_a.split('=', 1)[1]))
    if args:
        in_f = args[0]
        out_f = args[1] if len(args) > 1 else os.path.splitext(os.path.basename(urllib.parse.urlparse(in_f).path) if _is_remote(in_f) else in_f)[0] + ".glb"
        try:
            convert_x3d_to_glb(in_f, out_f, bone_mode=override)
        except (ValueError, PermissionError, MemoryError) as e:
            print(f"ERROR: conversion aborted: {e}", file=sys.stderr)
            sys.exit(1)
    else:
        for f in ["JoeKickAnimation.x3d", "HAnimGimbalJointController18.x3d", "JinFacsAu27MouthStretchMorpher.x3d", "CleanedYouClocks.x3d", "HumanoidComplete.x3d", "pelvis.x3d"]:
            if os.path.exists(f):
                convert_x3d_to_glb(f, os.path.splitext(f)[0] + ".glb", bone_mode=override)
