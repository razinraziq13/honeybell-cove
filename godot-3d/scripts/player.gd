extends CharacterBody3D
## 360-degree third-person farmer controller with orbit camera & raycast interaction.

signal interacted_at(world_pos: Vector3)

const SPEED := 6.2
const GRAVITY := 20.0

@onready var cam_pivot: Node3D = $CamPivot
@onready var spring_arm: SpringArm3D = $CamPivot/SpringArm3D
@onready var camera: Camera3D = $CamPivot/SpringArm3D/Camera3D
@onready var visual: Node3D = $Visual

var _yaw: float = 0.0
var _pitch: float = -0.58
var _orbiting: bool = false
var _walk_time: float = 0.0
var _swing_timer: float = 0.0

var _leg_l: MeshInstance3D
var _leg_r: MeshInstance3D
var _arm_l: Node3D
var _arm_r: Node3D


func _ready() -> void:
	_build_visual()
	camera.current = true
	cam_pivot.rotation = Vector3(_pitch, _yaw, 0.0)


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseButton:
		var mb := event as InputEventMouseButton
		if mb.button_index == MOUSE_BUTTON_RIGHT:
			_orbiting = mb.pressed
		elif mb.button_index == MOUSE_BUTTON_WHEEL_UP and mb.pressed:
			spring_arm.spring_length = clampf(spring_arm.spring_length - 1.0, 5.0, 18.0)
		elif mb.button_index == MOUSE_BUTTON_WHEEL_DOWN and mb.pressed:
			spring_arm.spring_length = clampf(spring_arm.spring_length + 1.0, 5.0, 18.0)
		elif mb.button_index == MOUSE_BUTTON_LEFT and mb.pressed:
			_try_click_world(mb.position)

	elif event is InputEventMouseMotion and _orbiting:
		var mm := event as InputEventMouseMotion
		_yaw -= mm.relative.x * 0.006
		_pitch = clampf(_pitch - mm.relative.y * 0.005, -1.15, -0.28)
		cam_pivot.rotation = Vector3(_pitch, _yaw, 0.0)

	elif event.is_action_pressed("interact"):
		var forward := -visual.global_transform.basis.z
		_swing_timer = 0.32
		interacted_at.emit(global_position + forward * 1.35)


func _physics_process(delta: float) -> void:
	# Keyboard orbit fallback (Q / R)
	if Input.is_action_pressed("cam_left"):
		_yaw += 1.8 * delta
	if Input.is_action_pressed("cam_right"):
		_yaw -= 1.8 * delta
	cam_pivot.rotation = Vector3(_pitch, _yaw, 0.0)

	# Gravity
	if not is_on_floor():
		velocity.y -= GRAVITY * delta

	# Camera-relative 360-degree movement
	var input_vec := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
	var cam_basis := Basis(Vector3.UP, _yaw)
	var move_dir := (cam_basis * Vector3(input_vec.x, 0.0, input_vec.y)).normalized()

	if move_dir.length() > 0.05:
		velocity.x = move_dir.x * SPEED
		velocity.z = move_dir.z * SPEED
		var target_angle := atan2(-move_dir.x, -move_dir.z)
		visual.rotation.y = lerp_angle(visual.rotation.y, target_angle, 12.0 * delta)
		_walk_time += delta * 11.0
	else:
		velocity.x = move_toward(velocity.x, 0.0, SPEED * 8.0 * delta)
		velocity.z = move_toward(velocity.z, 0.0, SPEED * 8.0 * delta)
		_walk_time = 0.0

	move_and_slide()
	_animate_limbs(delta)


func _animate_limbs(delta: float) -> void:
	var stride := sin(_walk_time) * 0.55 if _walk_time > 0.0 else 0.0
	if _leg_l and _leg_r:
		_leg_l.rotation.x = stride
		_leg_r.rotation.x = -stride
	if _arm_l:
		_arm_l.rotation.x = -stride * 0.75
	if _arm_r:
		if _swing_timer > 0.0:
			_swing_timer = maxf(0.0, _swing_timer - delta)
			_arm_r.rotation.x = -sin((_swing_timer / 0.32) * PI) * 1.9
		else:
			_arm_r.rotation.x = stride * 0.75


func _try_click_world(screen_pos: Vector2) -> void:
	var from := camera.project_ray_origin(screen_pos)
	var dir := camera.project_ray_normal(screen_pos)
	var space_state := get_world_3d().direct_space_state
	var query := PhysicsRayQueryParameters3D.create(from, from + dir * 60.0)
	query.exclude = [get_rid()]
	var hit := space_state.intersect_ray(query)
	if hit.has("position"):
		var hit_pos: Vector3 = hit["position"]
		# Face clicked spot & interact if within reach
		var flat_delta := Vector3(hit_pos.x - global_position.x, 0.0, hit_pos.z - global_position.z)
		if flat_delta.length() > 0.1:
			visual.rotation.y = atan2(-flat_delta.x, -flat_delta.z)
		if flat_delta.length() <= 4.2:
			_swing_timer = 0.32
			interacted_at.emit(hit_pos)
		else:
			GameState.log_message("Walk closer to interact with that spot.")


func _build_visual() -> void:
	var shirt_mat := _mat(Color(0.91, 0.33, 0.21))
	var denim_mat := _mat(Color(0.20, 0.35, 0.52))
	var skin_mat := _mat(Color(1.0, 0.80, 0.62))
	var hat_mat := _mat(Color(0.96, 0.79, 0.32))
	var ribbon_mat := _mat(Color(0.80, 0.28, 0.22))

	_leg_l = _box(Vector3(0.18, 0.38, 0.20), denim_mat, Vector3(-0.12, 0.19, 0.0))
	_leg_r = _box(Vector3(0.18, 0.38, 0.20), denim_mat, Vector3(0.12, 0.19, 0.0))
	visual.add_child(_leg_l)
	visual.add_child(_leg_r)

	var torso := _box(Vector3(0.46, 0.48, 0.28), shirt_mat, Vector3(0.0, 0.60, 0.0))
	var overalls := _box(Vector3(0.42, 0.26, 0.30), denim_mat, Vector3(0.0, 0.48, 0.0))
	visual.add_child(torso)
	visual.add_child(overalls)

	_arm_l = Node3D.new()
	_arm_l.position = Vector3(-0.31, 0.76, 0.0)
	_arm_l.add_child(_box(Vector3(0.14, 0.38, 0.16), shirt_mat, Vector3(0.0, -0.16, 0.0)))
	_arm_l.add_child(_box(Vector3(0.13, 0.13, 0.13), skin_mat, Vector3(0.0, -0.38, 0.0)))
	visual.add_child(_arm_l)

	_arm_r = Node3D.new()
	_arm_r.position = Vector3(0.31, 0.76, 0.0)
	_arm_r.add_child(_box(Vector3(0.14, 0.38, 0.16), shirt_mat, Vector3(0.0, -0.16, 0.0)))
	_arm_r.add_child(_box(Vector3(0.13, 0.13, 0.13), skin_mat, Vector3(0.0, -0.38, 0.0)))
	visual.add_child(_arm_r)

	var head := _box(Vector3(0.46, 0.44, 0.42), skin_mat, Vector3(0.0, 1.08, 0.0))
	visual.add_child(head)

	# Straw hat
	var brim := MeshInstance3D.new()
	var brim_mesh := CylinderMesh.new()
	brim_mesh.top_radius = 0.44
	brim_mesh.bottom_radius = 0.46
	brim_mesh.height = 0.06
	brim.mesh = brim_mesh
	brim.material_override = hat_mat
	brim.position = Vector3(0.0, 1.32, 0.0)
	brim.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	visual.add_child(brim)

	var crown := MeshInstance3D.new()
	var crown_mesh := CylinderMesh.new()
	crown_mesh.top_radius = 0.25
	crown_mesh.bottom_radius = 0.27
	crown_mesh.height = 0.20
	crown.mesh = crown_mesh
	crown.material_override = hat_mat
	crown.position = Vector3(0.0, 1.43, 0.0)
	crown.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	visual.add_child(crown)

	var band := MeshInstance3D.new()
	var band_mesh := CylinderMesh.new()
	band_mesh.top_radius = 0.28
	band_mesh.bottom_radius = 0.28
	band_mesh.height = 0.05
	band.mesh = band_mesh
	band.material_override = ribbon_mat
	band.position = Vector3(0.0, 1.36, 0.0)
	visual.add_child(band)


func _box(sz: Vector3, m: StandardMaterial3D, pos: Vector3) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = sz
	mi.mesh = bm
	mi.material_override = m
	mi.position = pos
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	return mi


func _mat(col: Color) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = col
	m.roughness = 0.72
	return m
