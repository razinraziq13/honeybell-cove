extends Node3D
## Honeybell Cove 3D World: Procedural rolling terrain, shader water, swaying grass,
## organic farm plots, 3D buildings, regrowing resources, and dynamic day/night sky.

const WATER_SHADER := preload("res://shaders/water.gdshader")
const ResourceNodeScript := preload("res://scripts/resource_node.gd")

const TILE_SIZE := 1.6
const COTTAGE_POS := Vector3(-6.0, 0.0, -7.5)
const MARKET_POS := Vector3(2.5, 0.0, -7.5)
const SHIPPING_POS := Vector3(-2.0, 0.0, -6.2)

var _sun: DirectionalLight3D
var _world_env: WorldEnvironment
var _sky_mat: ProceduralSkyMaterial
var _farm_root: Node3D
var _player: Node3D


func _ready() -> void:
	_setup_sky_and_sun()
	_build_rolling_terrain()
	_build_water_plane()
	_build_grass_multimesh()
	_build_buildings_and_props()
	_init_organic_farm_plots()

	_farm_root = Node3D.new()
	add_child(_farm_root)
	_rebuild_farm_visuals()

	_spawn_regrowing_resources()

	_player = get_node_or_null("Player")
	if _player and _player.has_signal("interacted_at"):
		_player.interacted_at.connect(_on_player_interact)

	GameState.world_refresh_requested.connect(_rebuild_farm_visuals)
	GameState.log_message("Welcome to Honeybell Cove 3D! WASD walk · Right-drag orbit · E/Click farm.")


func _process(delta: float) -> void:
	GameState.minute += delta * 2.2
	if GameState.minute >= 1440.0:
		GameState.advance_day()
	_update_day_night_lighting()


func _setup_sky_and_sun() -> void:
	_sun = DirectionalLight3D.new()
	_sun.rotation_degrees = Vector3(-48.0, -32.0, 0.0)
	_sun.shadow_enabled = true
	_sun.light_energy = 2.2
	add_child(_sun)

	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	env.sky = Sky.new()
	_sky_mat = ProceduralSkyMaterial.new()
	_sky_mat.sky_top_color = Color(0.28, 0.62, 0.88)
	_sky_mat.sky_horizon_color = Color(0.75, 0.89, 0.96)
	_sky_mat.ground_bottom_color = Color(0.24, 0.36, 0.22)
	_sky_mat.ground_horizon_color = Color(0.55, 0.72, 0.56)
	env.sky.sky_material = _sky_mat
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.tonemap_mode = Environment.TONE_MAPPER_AGX
	env.fog_enabled = true
	env.fog_light_color = Color(0.72, 0.86, 0.92)
	env.fog_density = 0.008

	_world_env = WorldEnvironment.new()
	_world_env.environment = env
	add_child(_world_env)


func _update_day_night_lighting() -> void:
	var m := GameState.minute
	var dark := clampf(maxf((m - 1050.0) / 180.0, (410.0 - m) / 110.0), 0.0, 1.0)
	var dusk := sin(dark * PI)
	_sun.light_energy = lerpf(2.3, 0.45, dark)
	_sun.light_color = Color(1.0, 0.96, 0.85).lerp(Color(1.0, 0.58, 0.30), dusk * 0.75).lerp(Color(0.45, 0.58, 0.92), dark)
	_sun.rotation_degrees.x = lerpf(-52.0, -20.0, dark)
	_sky_mat.sky_top_color = Color(0.28, 0.62, 0.88).lerp(Color(0.08, 0.11, 0.24), dark)
	_sky_mat.sky_horizon_color = Color(0.75, 0.89, 0.96).lerp(Color(0.92, 0.52, 0.36), dusk * 0.8).lerp(Color(0.14, 0.18, 0.32), dark)


func _terrain_height(x: float, z: float) -> float:
	# Flat playable heart for farm/cottage, gentle hills around perimeter, carved river & pond
	var center_flat := clampf((Vector2(x, z).length() - 12.0) / 8.0, 0.0, 1.0)
	var hill := (sin(x * 0.14) * cos(z * 0.14) + 1.0) * 1.15 * center_flat
	# Western river channel
	var river_dist := absf(x - (-15.5 + sin(z * 0.18) * 2.2))
	var river_dip := maxf(0.0, 1.0 - river_dist / 3.2) * -1.45
	# Eastern pond basin
	var pond_dist := Vector2(x - 11.5, z - 4.5).length()
	var pond_dip := maxf(0.0, 1.0 - pond_dist / 5.2) * -1.35
	# Southern beach drop
	var south_drop := -clampf((z - 19.0) * 0.35, 0.0, 1.8)
	return hill + river_dip + pond_dip + south_drop


func _build_rolling_terrain() -> void:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var grid_n := 64
	var span := 68.0
	var half := span * 0.5
	var step := span / float(grid_n)

	for gz in grid_n:
		for gx in grid_n:
			var x0 := -half + gx * step
			var z0 := -half + gz * step
			var x1 := x0 + step
			var z1 := z0 + step

			var p00 := Vector3(x0, _terrain_height(x0, z0), z0)
			var p10 := Vector3(x1, _terrain_height(x1, z0), z0)
			var p01 := Vector3(x0, _terrain_height(x0, z1), z1)
			var p11 := Vector3(x1, _terrain_height(x1, z1), z1)

			var tris := [[p00, p10, p11], [p00, p11, p01]]
			for tri in tris:
				for pt in tri:
					var h: float = pt.y
					var col := Color(0.46, 0.72, 0.32)
					if h < -0.18:
						col = Color(0.84, 0.73, 0.49) # Sandy bank / shore
					elif h > 1.1:
						col = Color(0.32, 0.58, 0.28) # Lush hilltops
					elif absf(pt.z + 5.2) < 1.1 and pt.x > -8.0 and pt.x < 11.0:
						col = Color(0.82, 0.65, 0.42) # Dirt path
					st.set_color(col)
					st.add_vertex(pt)

	st.generate_normals()
	var mesh := st.commit()
	var ground := MeshInstance3D.new()
	ground.mesh = mesh
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.92
	ground.material_override = mat
	add_child(ground)

	# Generate exact trimesh collision for smooth walking up/down slopes
	var body := StaticBody3D.new()
	var col_shape := CollisionShape3D.new()
	col_shape.shape = mesh.create_trimesh_shape()
	body.add_child(col_shape)
	add_child(body)


func _build_water_plane() -> void:
	var water := MeshInstance3D.new()
	var pm := PlaneMesh.new()
	pm.size = Vector2(74.0, 74.0)
	pm.subdivide_width = 48
	pm.subdivide_depth = 48
	water.mesh = pm
	var smat := ShaderMaterial.new()
	smat.shader = WATER_SHADER
	water.material_override = smat
	water.position = Vector3(0.0, -0.32, 0.0)
	add_child(water)


func _build_grass_multimesh() -> void:
	var blade := BoxMesh.new()
	blade.size = Vector3(0.09, 0.32, 0.05)
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = blade
	mm.instance_count = 550

	var rng := RandomNumberGenerator.new()
	rng.seed = 4242
	var placed := 0
	var attempts := 0
	while placed < mm.instance_count and attempts < 3000:
		attempts += 1
		var gx := rng.randf_range(-26.0, 26.0)
		var gz := rng.randf_range(-24.0, 18.0)
		# Skip farmland clearing & cottage/market yard
		if gx > -8.5 and gx < 6.5 and gz > -9.5 and gz < 7.0:
			continue
		var gy := _terrain_height(gx, gz)
		if gy < 0.02:
			continue
		var t := Transform3D(Basis(Vector3.UP, rng.randf_range(0.0, TAU)), Vector3(gx, gy + 0.14, gz))
		t = t.scaled_local(Vector3(1.0, rng.randf_range(0.7, 1.45), 1.0))
		mm.set_instance_transform(placed, t)
		placed += 1
	mm.visible_instance_count = placed

	var mmi := MultiMeshInstance3D.new()
	mmi.multimesh = mm
	var gm := StandardMaterial3D.new()
	gm.albedo_color = Color(0.38, 0.70, 0.27)
	gm.roughness = 0.88
	mmi.material_override = gm
	add_child(mmi)


func _build_buildings_and_props() -> void:
	_make_building(COTTAGE_POS, Color(0.70, 0.27, 0.19), Color(0.95, 0.82, 0.58), Vector3(3.8, 2.2, 3.2))
	_make_building(MARKET_POS, Color(0.16, 0.45, 0.44), Color(0.94, 0.84, 0.62), Vector3(3.4, 2.0, 2.8))

	# Shipping chest
	var bin := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = Vector3(1.1, 0.85, 0.85)
	bin.mesh = bm
	bin.material_override = _mat(Color(0.78, 0.45, 0.22))
	bin.position = SHIPPING_POS + Vector3(0.0, 0.42, 0.0)
	bin.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	add_child(bin)


func _make_building(pos: Vector3, roof_col: Color, wall_col: Color, sz: Vector3) -> void:
	var body := StaticBody3D.new()
	body.position = pos

	var walls := MeshInstance3D.new()
	var wm := BoxMesh.new()
	wm.size = sz
	walls.mesh = wm
	walls.material_override = _mat(wall_col)
	walls.position.y = sz.y * 0.5
	walls.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	body.add_child(walls)

	var roof := MeshInstance3D.new()
	var rm := CylinderMesh.new()
	rm.top_radius = 0.05
	rm.bottom_radius = maxf(sz.x, sz.z) * 0.78
	rm.height = 1.4
	rm.radial_segments = 4
	roof.mesh = rm
	roof.material_override = _mat(roof_col)
	roof.rotation.y = PI * 0.25
	roof.scale = Vector3(sz.x / maxf(sz.x, sz.z), 1.0, sz.z / maxf(sz.x, sz.z))
	roof.position.y = sz.y + 0.65
	roof.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	body.add_child(roof)

	var door := MeshInstance3D.new()
	var dm := BoxMesh.new()
	dm.size = Vector3(0.85, 1.35, 0.12)
	door.mesh = dm
	door.material_override = _mat(Color(0.46, 0.23, 0.14))
	door.position = Vector3(0.0, 0.68, sz.z * 0.5 + 0.03)
	body.add_child(door)

	var col := CollisionShape3D.new()
	var cs := BoxShape3D.new()
	cs.size = sz
	col.shape = cs
	col.position.y = sz.y * 0.5
	body.add_child(col)
	add_child(body)


func _is_organic_farm_tile(tx: int, tz: int) -> bool:
	# Rounded 44-tile clearing (non-rectangular!)
	if tz == -2 or tz == 3:
		return tx >= -3 and tx <= 2
	if tz >= -1 and tz <= 2:
		return tx >= -4 and tx <= 3
	return false


func _init_organic_farm_plots() -> void:
	for tz in range(-2, 4):
		for tx in range(-4, 4):
			if _is_organic_farm_tile(tx, tz):
				GameState.farm_plots[Vector2i(tx, tz)] = {
					"tilled": false,
					"watered": false,
					"crop_id": -1,
					"age": 0,
				}


func _rebuild_farm_visuals() -> void:
	for c in _farm_root.get_children():
		c.queue_free()

	for key in GameState.farm_plots.keys():
		var k: Vector2i = key
		var p: Dictionary = GameState.farm_plots[k]
		var wx := float(k.x) * TILE_SIZE
		var wz := float(k.y) * TILE_SIZE

		var soil := MeshInstance3D.new()
		var sm := BoxMesh.new()
		sm.size = Vector3(TILE_SIZE * 0.92, 0.08, TILE_SIZE * 0.92)
		soil.mesh = sm
		var soil_col := Color(0.36, 0.23, 0.17) if bool(p["watered"]) else (Color(0.64, 0.36, 0.19) if bool(p["tilled"]) else Color(0.55, 0.45, 0.28))
		soil.material_override = _mat(soil_col)
		soil.position = Vector3(wx, 0.03, wz)
		_farm_root.add_child(soil)

		var cid: int = int(p["crop_id"])
		if cid >= 0:
			var crop_def: Dictionary = GameState.CROPS[cid]
			var age: int = int(p["age"])
			var req_days: int = int(crop_def["days"])
			var ratio := clampf(float(age) / float(req_days), 0.15, 1.0)
			var ripe := age >= req_days

			var stem := MeshInstance3D.new()
			var stm := CylinderMesh.new()
			stm.top_radius = 0.08
			stm.bottom_radius = 0.11
			stm.height = 0.25 + ratio * 0.55
			stem.mesh = stm
			stem.material_override = _mat(Color(0.28, 0.64, 0.24))
			stem.position = Vector3(wx, 0.08 + stm.height * 0.5, wz)
			stem.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			_farm_root.add_child(stem)

			if ripe:
				var fruit := MeshInstance3D.new()
				var fm := SphereMesh.new()
				fm.radius = 0.26
				fruit.mesh = fm
				var fmat := _mat(crop_def["color"])
				fmat.emission_enabled = true
				fmat.emission = crop_def["color"]
				fmat.emission_energy_multiplier = 0.35
				fruit.material_override = fmat
				fruit.position = Vector3(wx, 0.14 + stm.height, wz)
				fruit.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				_farm_root.add_child(fruit)


func _spawn_regrowing_resources() -> void:
	var tree_spots := [
		[-11.0, -9.0, 0], [-10.5, 1.5, 0], [-11.5, 9.0, 1], [-5.5, 11.5, 0],
		[1.5, 11.5, 1], [7.5, -10.5, 0], [11.5, -6.5, 1], [14.5, -2.5, 0],
		[17.5, 9.5, 1], [-8.0, -15.5, 1], [3.5, -15.0, 0], [10.0, -14.5, 1],
		[-19.5, -6.0, 1], [-20.0, 6.0, 0], [19.0, -11.0, 1], [19.5, 2.0, 0],
	]
	for row in tree_spots:
		var node := StaticBody3D.new()
		node.set_script(ResourceNodeScript)
		node.kind = row[2]
		var x: float = row[0]
		var z: float = row[1]
		node.position = Vector3(x, _terrain_height(x, z), z)
		add_child(node)

	var mush_spots := [
		[-9.0, 6.5], [-4.0, 9.0], [5.5, 9.5], [9.5, -3.5],
		[-12.5, -3.5], [13.5, 11.0],
	]
	for mpos in mush_spots:
		var mnode := StaticBody3D.new()
		mnode.set_script(ResourceNodeScript)
		mnode.kind = 2
		var mx: float = mpos[0]
		var mz: float = mpos[1]
		mnode.position = Vector3(mx, _terrain_height(mx, mz), mz)
		add_child(mnode)


func _on_player_interact(world_pos: Vector3) -> void:
	# 1. Buildings / Landmarks nearby
	if world_pos.distance_to(COTTAGE_POS + Vector3(0.0, 0.0, 1.8)) < 2.2:
		GameState.advance_day()
		return
	if world_pos.distance_to(SHIPPING_POS) < 2.0:
		GameState.ship_all_harvest()
		return
	if world_pos.distance_to(MARKET_POS + Vector3(0.0, 0.0, 1.6)) < 2.2:
		GameState.buy_seed(GameState.selected_seed)
		return

	# 2. Resource nodes (Trees / Mushrooms)
	var best_res: Node = null
	var best_dist := 2.0
	for child in get_children():
		if child is ResourceNode:
			var d := Vector2(child.global_position.x - world_pos.x, child.global_position.z - world_pos.z).length()
			if d < best_dist:
				best_dist = d
				best_res = child
	if best_res != null:
		best_res.harvest()
		return

	# 3. Organic Farm Plot under target
	var tx := roundi(world_pos.x / TILE_SIZE)
	var tz := roundi(world_pos.z / TILE_SIZE)
	var key := Vector2i(tx, tz)
	if not GameState.farm_plots.has(key):
		return

	var p: Dictionary = GameState.farm_plots[key]
	var cid: int = int(p["crop_id"])
	if cid >= 0:
		var crop_def: Dictionary = GameState.CROPS[cid]
		if int(p["age"]) >= int(crop_def["days"]):
			GameState.add_item(crop_def["name"], 1)
			if bool(crop_def["regrows"]):
				p["age"] = maxi(0, int(crop_def["days"]) - 2)
				GameState.log_message("Harvested %s! Regrows in 2 watered nights." % crop_def["name"])
			else:
				p["crop_id"] = -1
				p["age"] = 0
				GameState.log_message("Harvested %s!" % crop_def["name"])
			_rebuild_farm_visuals()
			return
		elif not bool(p["watered"]) and (GameState.selected_tool == 2 or GameState.selected_tool == 4):
			if GameState.spend_energy(1):
				p["watered"] = true
				GameState.log_message("Watered %s." % crop_def["name"])
				_rebuild_farm_visuals()
			return

	# Tool 0: Hoe, Tool 1: Plant Seed, Tool 2: Water
	if GameState.selected_tool == 0:
		if not bool(p["tilled"]) and GameState.spend_energy(1):
			p["tilled"] = true
			GameState.log_message("Tilled soil!")
			_rebuild_farm_visuals()
	elif GameState.selected_tool == 1:
		if not bool(p["tilled"]):
			GameState.log_message("Till the soil with Hoe (1) first!")
			return
		var sidx := GameState.selected_seed
		if GameState.seeds[sidx] <= 0:
			GameState.log_message("Out of %s seeds! Interact with Market Stall to buy." % GameState.CROPS[sidx]["name"])
			return
		if GameState.spend_energy(1):
			GameState.seeds[sidx] -= 1
			p["crop_id"] = sidx
			p["age"] = 0
			GameState.log_message("Planted %s! Remember to water (3)." % GameState.CROPS[sidx]["name"])
			GameState.stats_changed.emit()
			_rebuild_farm_visuals()
	elif GameState.selected_tool == 2 and cid >= 0 and not bool(p["watered"]):
		if GameState.spend_energy(1):
			p["watered"] = true
			_rebuild_farm_visuals()


func _mat(col: Color) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = col
	m.roughness = 0.80
	return m
