# Photoreal renderer for the floating 18-activity workflow (Blender 5.x, Cycles).
#
# Reads the scene dump written by `EXPORT_SCENE=... node scripts/generate-floating-previs.mjs`
# and reproduces the SAME model, camera and per-element choreography as the previs ray tracer,
# with physically-based materials, a sun key and soft studio light. Frames come out as
# transparent PNGs (model + ground shadow only); scripts/composite-blender-frames.mjs
# flattens them over the page colour and writes the webp sequence.
#
# Usage:
#   blender -b --factory-startup -P scripts/blender-floating-previs.py -- scene.json outdir from to step [samples]
#
# Generator axes are x right / y up / z forward; Blender is z-up, so points map (x, y, z) -> (x, -z, y).

import bpy, json, math, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
SCENE_JSON, OUTDIR = argv[0], argv[1]
FROM, TO, STEP = int(argv[2]), int(argv[3]), int(argv[4])
SAMPLES = int(argv[5]) if len(argv) > 5 else 48

data = json.load(open(SCENE_JSON))
F, LIGHTS_ON = data["F"], data["LIGHTS_ON"]
els = data["els"]

G2B = lambda p: (p[0], -p[2], p[1])  # generator point -> Blender point

# ───────────────────────── animation (port of stateAt in generate-floating-previs.mjs) ─────────────────────────
def ease_io(p): return 4 * p * p * p if p < 0.5 else 1 - ((-2 * p + 2) ** 3) / 2
def ease_out(p): return 1 - (1 - p) ** 3

def state_at(el, T):
    mn, mx = el["min"], el["max"]
    t = el.get("t")
    if t:
        p = (T - t[0]) / (t[1] - t[0])
        if p <= 0: return None
        if p < 1:
            g = el.get("grow")
            if g:
                k, s = g["axis"], ease_io(p)
                mn, mx = list(mn), list(mx)
                if g["anchor"] == "min": mx[k] = mn[k] + (mx[k] - mn[k]) * s
                else: mn[k] = mx[k] - (mx[k] - mn[k]) * s
            else:
                pts = list(el["path"]) + [[0, 0, 0]]
                segs = len(pts) - 1
                first = 1 if segs == 1 else 0.62
                rest = 0 if segs == 1 else (1 - first) / (segs - 1)
                if p >= first:
                    s = 1 + min(segs - 2, int((p - first) / rest)); q = (p - first - (s - 1) * rest) / rest
                else:
                    s = 0; q = p / first
                e = ease_out(q) if s == 0 else ease_io(q)
                a, b = pts[s], pts[s + 1]
                off = [a[j] + (b[j] - a[j]) * e for j in range(3)]
                mn = [v + off[j] for j, v in enumerate(mn)]
                mx = [v + off[j] for j, v in enumerate(mx)]
    return mn, mx

# ───────────────────────── materials ─────────────────────────
# name: (base colour - linear, roughness, metallic, extras...)
FABRIC = dict(rough=0.92, sheen=0.5)
MATS = {
    "slab":      dict(col=(0.40, 0.39, 0.37), rough=0.8, conc=1),
    "wall":      dict(col=(0.52, 0.50, 0.47), rough=0.85, conc=1),
    "block":     dict(col=(0.50, 0.485, 0.46), rough=0.9, conc=1),
    "cap":       dict(col=(0.32, 0.30, 0.27), rough=0.5, stone=1),
    "bed":       dict(col=(0.24, 0.24, 0.23), rough=0.9, conc=1),
    "putty":     dict(col=(0.62, 0.61, 0.58), rough=0.85, conc=1),
    "paint":     dict(col=(0.80, 0.78, 0.735), rough=0.55),
    "panel":     dict(col=(0.82, 0.81, 0.78), rough=0.7),
    "grid":      dict(col=(0.82, 0.82, 0.80), rough=0.45, metal=0.8),
    "wallpaper": dict(col=(0.56, 0.51, 0.43), rough=0.8, sheen=0.3),
    "tile":      dict(col=(0.16, 0.15, 0.135), rough=0.16, stone=1),
    "wtile":     dict(col=(0.68, 0.66, 0.62), rough=0.14, stone=1),
    "stone":     dict(col=(0.10, 0.095, 0.09), rough=0.2, stone=1),
    "stoneL":    dict(col=(0.24, 0.225, 0.20), rough=0.22, stone=1),
    "ground":    dict(col=(0.78, 0.74, 0.68), rough=1.0),

    "oak":          dict(col=(0.355, 0.235, 0.125), rough=0.4, wood="h"),
    "oakV":         dict(col=(0.355, 0.235, 0.125), rough=0.4, wood="v"),
    "oakPolish":    dict(col=(0.335, 0.22, 0.115), rough=0.22, wood="h"),
    "walnut":       dict(col=(0.115, 0.07, 0.04), rough=0.4, wood="h"),
    "walnutV":      dict(col=(0.115, 0.07, 0.04), rough=0.4, wood="v"),
    "walnutPolish": dict(col=(0.10, 0.062, 0.036), rough=0.2, wood="v"),
    "canvas":       dict(col=(0.62, 0.50, 0.36), rough=0.9, sheen=0.3),
    "carcass":      dict(col=(0.60, 0.55, 0.47), rough=0.5),

    "steel":   dict(col=(0.25, 0.25, 0.25), rough=0.4, metal=1),
    "alu":     dict(col=(0.16, 0.155, 0.15), rough=0.45, metal=1),
    "bronze":  dict(col=(0.21, 0.13, 0.065), rough=0.32, metal=1),
    "brass":   dict(col=(0.72, 0.55, 0.28), rough=0.3, metal=1),
    "chrome":  dict(col=(0.85, 0.87, 0.89), rough=0.1, metal=1),
    "mirror":  dict(col=(0.92, 0.94, 0.95), rough=0.015, metal=1),
    "tray":    dict(col=(0.6, 0.62, 0.64), rough=0.45, metal=1),
    "conduit": dict(col=(0.65, 0.66, 0.67), rough=0.4, metal=1),
    "flange":  dict(col=(0.45, 0.47, 0.49), rough=0.5, metal=1),
    "duct":    dict(col=(0.62, 0.64, 0.66), rough=0.35, metal=1),
    "jbox":    dict(col=(0.38, 0.39, 0.40), rough=0.6),
    "rod":     dict(col=(0.3, 0.3, 0.3), rough=0.5, metal=1),
    "unit":    dict(col=(0.74, 0.75, 0.75), rough=0.5),
    "diffuser":dict(col=(0.82, 0.82, 0.80), rough=0.4, metal=0.5),
    "plate":   dict(col=(0.80, 0.80, 0.78), rough=0.4),
    "white":   dict(col=(0.82, 0.82, 0.80), rough=0.3),
    "pvc":     dict(col=(0.52, 0.54, 0.57), rough=0.35),
    "pvcFit":  dict(col=(0.38, 0.40, 0.43), rough=0.35),
    "ppr":     dict(col=(0.07, 0.25, 0.55), rough=0.35),
    "pprFit":  dict(col=(0.05, 0.17, 0.42), rough=0.35),

    "glass":  dict(col=(1, 1, 1), rough=0.0, glassy=1),
    "frost":  dict(col=(0.92, 0.94, 0.93), rough=0.38, glassy=1),
    "screen": dict(col=(0.015, 0.015, 0.02), rough=0.12),

    "charcoal": dict(col=(0.09, 0.088, 0.085), **FABRIC),
    "ivory":    dict(col=(0.68, 0.64, 0.56), **FABRIC),
    "taupe":    dict(col=(0.33, 0.30, 0.26), **FABRIC),
    "tan":      dict(col=(0.10, 0.062, 0.038), rough=0.45, sheen=0.25),
    "blind":    dict(col=(0.74, 0.71, 0.65), **FABRIC),
    "curtain":  dict(col=(0.70, 0.65, 0.57), **FABRIC),
    "rug":      dict(col=(0.52, 0.48, 0.42), **FABRIC),
    "clay":     dict(col=(0.44, 0.26, 0.18), **FABRIC),
    "sage":     dict(col=(0.30, 0.34, 0.27), **FABRIC),
    "leaf":     dict(col=(0.045, 0.09, 0.045), rough=0.5, sheen=0.3),
    "leaf2":    dict(col=(0.08, 0.13, 0.06), rough=0.5, sheen=0.3),
    "pot":      dict(col=(0.52, 0.49, 0.44), rough=0.8),
    "soil":     dict(col=(0.07, 0.055, 0.045), rough=1.0),

    "lamp": dict(col=(0.85, 0.85, 0.82), rough=0.4, emit=(1.0, 0.86, 0.66), estr=14),
    "glow": dict(col=(0.8, 0.74, 0.62), rough=0.5, emit=(1.0, 0.8, 0.55), estr=9),
}

emissive_inputs = []  # (emission_strength socket, base strength) — driven by lightsOn each frame

def make_mat(name):
    p = MATS.get(name, dict(col=(0.5, 0.5, 0.5), rough=0.6))
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*p["col"], 1)
    bsdf.inputs["Roughness"].default_value = p.get("rough", 0.6)
    bsdf.inputs["Metallic"].default_value = p.get("metal", 0)
    if p.get("sheen"):
        bsdf.inputs["Sheen Weight"].default_value = p["sheen"]
    if p.get("glassy"):
        bsdf.inputs["Transmission Weight"].default_value = 1.0
        bsdf.inputs["IOR"].default_value = 1.45
    if p.get("emit"):
        bsdf.inputs["Emission Color"].default_value = (*p["emit"], 1)
        bsdf.inputs["Emission Strength"].default_value = 0.0
        emissive_inputs.append((bsdf.inputs["Emission Strength"], p["estr"]))
    # procedural relief: concrete / stone get a noise bump, wood gets fine directional grain
    if p.get("conc") or p.get("stone") or p.get("wood"):
        tex = nt.nodes.new("ShaderNodeTexNoise")
        tex.noise_dimensions = "3D"
        if p.get("wood"):
            tex.inputs["Scale"].default_value = 9.0
            tex.inputs["Detail"].default_value = 6.0
            tex.inputs["Distortion"].default_value = 0.4
            mapping = nt.nodes.new("ShaderNodeMapping")
            # squash noise along one axis -> grain stripes; vertical for "v" woods
            mapping.inputs["Scale"].default_value = (1, 24, 1) if p["wood"] == "v" else (24, 1, 24)
            coord = nt.nodes.new("ShaderNodeTexCoord")
            nt.links.new(coord.outputs["Object"], mapping.inputs["Vector"])
            nt.links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
            bump_str = 0.04
        else:
            tex.inputs["Scale"].default_value = 3.0 if p.get("conc") else 5.0
            tex.inputs["Detail"].default_value = 7.0
            bump_str = 0.1 if p.get("conc") else 0.03
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = bump_str
        nt.links.new(tex.outputs["Fac"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
        # mild colour variation from the same noise
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.inputs["Factor"].default_value = 0.35 if p.get("conc") else 0.3
        c = p["col"]
        mix.inputs["A"].default_value = (*c, 1)
        mix.inputs["B"].default_value = (c[0] * 0.72, c[1] * 0.72, c[2] * 0.72, 1)
        nt.links.new(tex.outputs["Fac"], mix.inputs["Factor"])
        nt.links.new(mix.outputs["Result"], bsdf.inputs["Base Color"])
    return m

# ───────────────────────── scene build ─────────────────────────
scene = bpy.context.scene
for o in list(scene.objects): bpy.data.objects.remove(o, do_unlink=True)

mats = {}
def mat(name):
    if name not in mats: mats[name] = make_mat(name)
    return mats[name]

# shared base meshes
bpy.ops.mesh.primitive_cube_add(size=2)
cube_mesh = bpy.context.object.data
bpy.data.objects.remove(bpy.context.object, do_unlink=True)
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=1, depth=2)
cyl_obj = bpy.context.object
bpy.ops.object.shade_smooth()
cyl_mesh = cyl_obj.data
bpy.data.objects.remove(cyl_obj, do_unlink=True)
cube_mesh.materials.append(None)  # one slot on each shared mesh; the material itself is object-linked
cyl_mesh.materials.append(None)

NO_BEVEL = {"glass", "frost", "putty", "paint", "wallpaper", "blind", "curtain", "rug", "bed", "ground"}
SOFT = {"ivory", "taupe", "charcoal", "clay", "sage", "tan"}  # upholstery: generous round-overs

objects = []  # (el, object)
for idx, el in enumerate(els):
    name = f"el{idx:04d}_{el['mat']}"
    me = cube_mesh if el["k"] == 0 else cyl_mesh
    ob = bpy.data.objects.new(name, me)  # shared mesh; modifiers and the material link are per-object
    scene.collection.objects.link(ob)
    if el["k"] == 1: ob.rotation_euler = (0, math.pi / 2, 0)   # generator x-axis cylinder
    elif el["k"] == 3: ob.rotation_euler = (math.pi / 2, 0, 0) # generator z-axis cylinder
    ob.material_slots[0].link = "OBJECT"
    ob.material_slots[0].material = mat(el["mat"])
    if el["mat"] == "ground":
        ob.is_shadow_catcher = True
    elif el["k"] == 0 and el["mat"] not in NO_BEVEL:
        dims = [el["max"][i] - el["min"][i] for i in range(3)]
        small = min(dims)
        if small > 0.012:
            bv = ob.modifiers.new("bevel", "BEVEL")
            bv.width = min(0.05 if el["mat"] in SOFT else 0.006, small * 0.33)
            bv.segments = 4 if el["mat"] in SOFT else 2
            bv.use_clamp_overlap = True
            bv.harden_normals = False
    objects.append((el, ob))

# camera: fixed, level view axis, horizontal half-tangent 0.47, u-offset 0.03, v-top 0.345 (as the previs)
EYE_G = (6.5, 1.35, 12.0)
TANH, VTOP, UOFF = 0.47, 0.345, 0.03
TANV = TANH * 1080 / 1440
cam = bpy.data.cameras.new("cam")
cam.sensor_fit = "HORIZONTAL"
cam.sensor_width = 36
cam.lens = 36 / (2 * TANH)
cam.shift_x = UOFF / (2 * TANH)
cam.shift_y = (VTOP - TANV) / (2 * TANH)  # centre of the vertical span, relative to sensor width
camo = bpy.data.objects.new("cam", cam)
scene.collection.objects.link(camo)
camo.location = G2B(EYE_G)
d = Vector((-0.4 - EYE_G[0], 0, 2.3 - EYE_G[2]))  # generator-space level view axis
view = Vector((d.x, -d.z, 0)).normalized()
camo.rotation_euler = view.to_track_quat("-Z", "Y").to_euler()  # camera-local +Y is up: no roll
scene.camera = camo

# sun key (same direction as the previs SUN), soft studio world, broad front fill
sun = bpy.data.lights.new("sun", "SUN")
sun.energy = 3.2
sun.angle = math.radians(3)
sun.color = (1.0, 0.96, 0.9)
suno = bpy.data.objects.new("sun", sun)
scene.collection.objects.link(suno)
sun_dir_g = Vector((0.42, 0.6, 0.68)).normalized()      # direction TOWARD the light
to_light = Vector((sun_dir_g.x, -sun_dir_g.z, sun_dir_g.y))
suno.rotation_euler = to_light.to_track_quat("Z", "Y").to_euler()

world = bpy.data.worlds.new("world")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.82, 0.84, 0.88, 1)
bg.inputs["Strength"].default_value = 0.75

fill = bpy.data.lights.new("fill", "AREA")
fill.energy = 900
fill.size = 14
fill.color = (1.0, 0.98, 0.95)
fillo = bpy.data.objects.new("fill", fill)
scene.collection.objects.link(fillo)
fillo.location = G2B((2.0, 5.5, 13.0))
aim = Vector(G2B((0, 1.2, 2.5))) - Vector(fillo.location)
fillo.rotation_euler = aim.to_track_quat("-Z", "Y").to_euler()

# ───────────────────────── render settings ─────────────────────────
scene.render.engine = "CYCLES"
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "METAL"
prefs.get_devices()
for dev in prefs.devices:
    dev.use = dev.type != "CPU"  # GPU only: a co-enabled CPU slows Metal right down
    print("cycles device:", dev.name, dev.type, "use:", dev.use)
scene.cycles.device = "GPU"
if hasattr(scene.cycles, "denoising_use_gpu"): scene.cycles.denoising_use_gpu = True
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.cycles.adaptive_threshold = 0.05
scene.cycles.max_bounces = 8
scene.cycles.diffuse_bounces = 3
scene.cycles.glossy_bounces = 4
scene.cycles.transmission_bounces = 8
scene.cycles.transparent_max_bounces = 8
scene.cycles.sample_clamp_indirect = 8.0
scene.render.resolution_x = 1440
scene.render.resolution_y = 1080
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Base Contrast"
scene.view_settings.exposure = 0.55

# ───────────────────────── frame loop ─────────────────────────
EPS = 1e-5
def apply_T(T):
    lights_on = max(0.0, min(1.0, (T - LIGHTS_ON) / 0.08))
    for sock, base in emissive_inputs:
        sock.default_value = base * lights_on
    for el, ob in objects:
        s = state_at(el, T)
        if s is None:
            ob.hide_render = True
            continue
        mn, mx = s
        dx, dy, dz = (max(mx[i] - mn[i], EPS) for i in range(3))
        ob.hide_render = False
        cx, cy, cz = ((mn[i] + mx[i]) / 2 for i in range(3))
        ob.location = (cx, -cz, cy)
        if el["k"] == 0:
            ob.scale = (dx / 2, dz / 2, dy / 2)
        elif el["k"] == 1:   # along generator x -> local Z after ry=90
            r = dy / 2
            ob.scale = (r, r, dx / 2)
        elif el["k"] == 2:   # along generator y -> Blender Z
            r = dx / 2
            ob.scale = (r, r, dy / 2)
        else:                # along generator z -> Blender Y after rx=90
            r = dx / 2
            ob.scale = (r, r, dz / 2)

import time
t0 = time.time()
done = 0
for i in range(FROM, TO + 1, STEP):
    apply_T(i / F)
    scene.render.filepath = f"{OUTDIR}/frame-{i + 1:04d}.png"
    bpy.ops.render.render(write_still=True)
    done += 1
print(f"BLENDER DONE frames {FROM}-{TO} step {STEP}: {done} frames in {time.time() - t0:.0f}s")
