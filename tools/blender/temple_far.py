# 大伯公廟的遠景版：拿掉小東西，其餘減面後輸出 GLB（頂點色、UV、材質都留著）
import bpy, sys
src, dst = sys.argv[-2], sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
DROP = {'Street apron', 'Festival', 'Lanterns and trim', 'Carved stonework', 'Incense burner', 'Street lamps'}
RATIO = {'Terrace': 0.75, 'Balustrade': 0.14, 'Hall': 0.16, 'Jade roofs': 0.13, 'Gate and wings': 0.13, 'Courtyard': 0.12, 'Porcelain': 1.0}
total = 0
for o in list(bpy.context.scene.objects):
    if o.type != 'MESH':
        continue
    if o.name in DROP:
        bpy.data.objects.remove(o, do_unlink=True)
        continue
    r = RATIO.get(o.name, 0.2)
    before = len(o.data.polygons)
    if r < 1:
        bpy.context.view_layer.objects.active = o
        o.select_set(True)
        m = o.modifiers.new('dec', 'DECIMATE')
        m.ratio = r
        m.use_collapse_triangulate = True
        bpy.ops.object.modifier_apply(modifier=m.name)
        o.select_set(False)
    o.data.calc_loop_triangles()
    n = len(o.data.loop_triangles)
    total += n
    print(f'{o.name}: {before} -> {n}')
print('total', total)
bpy.ops.export_scene.gltf(filepath=dst, export_format='GLB', export_normals=False, export_apply=True, export_yup=True, export_vertex_color='MATERIAL', export_all_vertex_colors=True, export_animations=False)
