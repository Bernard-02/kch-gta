# Blender（bpy 模組）冒煙測試：匯入 FBX/GLB、減面、烘焙環境光遮蔽、輸出 GLB、算一張預覽圖
import sys, time, os
import bpy
fbx, glb, out = sys.argv[1], sys.argv[2], sys.argv[3]
t0 = time.time()
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def tris(objs):
    n = 0
    for o in objs:
        if o.type == 'MESH':
            o.data.calc_loop_triangles(); n += len(o.data.loop_triangles)
    return n
res = {}
# 1. FBX 匯入
reset()
try:
    bpy.ops.import_scene.fbx(filepath=fbx)
    meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    arms = [o for o in bpy.context.scene.objects if o.type == 'ARMATURE']
    res['fbx'] = f'ok meshes={len(meshes)} armatures={len(arms)} tris={tris(meshes)}'
    # 2. 減面（保留蒙皮權重）再輸出 GLB
    for o in meshes:
        m = o.modifiers.new('dec', 'DECIMATE'); m.ratio = 0.4
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier='dec')
    res['decimate'] = f'ok tris={tris(meshes)}'
    bpy.ops.export_scene.gltf(filepath=os.path.join(out, 'avatar_lod.glb'), export_format='GLB')
    res['export'] = f'ok {os.path.getsize(os.path.join(out, "avatar_lod.glb"))} bytes'
except Exception as e:
    res['fbx'] = 'FAIL ' + repr(e)[:300]
# 3. GLB 匯入
reset()
try:
    bpy.ops.import_scene.gltf(filepath=glb)
    meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    res['glb'] = f'ok objects={len(meshes)} tris={tris(meshes)}'
except Exception as e:
    res['glb'] = 'FAIL ' + repr(e)[:300]
# 4. 烘焙 AO：一個盒子站在地板上，把陰影烤到地板的貼圖
reset()
try:
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = 16
    bpy.ops.mesh.primitive_plane_add(size=6)
    floor = bpy.context.object
    bpy.ops.mesh.primitive_cube_add(size=1.5, location=(0, 0, 0.75))
    bpy.ops.object.select_all(action='DESELECT')
    floor.select_set(True); bpy.context.view_layer.objects.active = floor
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.smart_project(); bpy.ops.object.mode_set(mode='OBJECT')
    img = bpy.data.images.new('ao', 256, 256)
    mat = bpy.data.materials.new('m'); mat.use_nodes = True
    node = mat.node_tree.nodes.new('ShaderNodeTexImage'); node.image = img
    mat.node_tree.nodes.active = node
    floor.data.materials.append(mat)
    t = time.time()
    bpy.ops.object.bake(type='AO')
    img.filepath_raw = os.path.join(out, 'ao.png'); img.file_format = 'PNG'; img.save()
    res['bake_ao'] = f'ok {time.time()-t:.1f}s'
    # 5. 算一張小預覽圖
    bpy.ops.object.light_add(type='SUN', location=(3, -3, 6)); bpy.context.object.data.energy = 3
    bpy.ops.object.camera_add(location=(5, -5, 4), rotation=(1.1, 0, 0.785)); sc.camera = bpy.context.object
    sc.render.resolution_x, sc.render.resolution_y = 480, 270
    sc.render.filepath = os.path.join(out, 'preview.png')
    t = time.time()
    bpy.ops.render.render(write_still=True)
    res['render'] = f'ok {time.time()-t:.1f}s'
except Exception as e:
    res['bake/render'] = 'FAIL ' + repr(e)[:300]
for k, v in res.items(): print(k, '→', v)
print('total', round(time.time() - t0, 1), 's')
