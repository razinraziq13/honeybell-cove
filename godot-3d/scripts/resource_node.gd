extends StaticBody3D
class_name ResourceNode
## Harvestable 3D Tree or Mushroom that visibly regrows over time or overnight.

enum Kind { OAK, PINE, MUSHROOM }

@export var kind: Kind = Kind.OAK
@export var regrow_seconds: float = 20.0

var stage: int = 3 # 0=stump/empty, 1=sapling/bud, 2=young, 3=mature
var _elapsed: float = 0.0
var _visual_root: Node3D
var _collider: CollisionShape3D


func _ready() -> void:
	_visual_root = Node3D.new()
	add_child(_visual_root)

	_collider = CollisionShape3D.new()
	var shape := CylinderShape3D.new()
	shape.radius = 0.25 if kind == Kind.MUSHROOM else 0.45
	shape.height = 0.6 if kind == Kind.MUSHROOM else 2.2
	_collider.shape = shape
	_collider.position.y = shape.height * 0.5
	add_child(_collider)

	GameState.day_changed.connect(_on_day_changed)
	_rebuild_mesh()


func _process(delta: float) -> void:
	if stage >= 3:
		return
	_elapsed += delta
	var ratio := _elapsed / regrow_seconds
	var next_stage := 0
	if ratio >= 1.0:
		next_stage = 3
	elif ratio >= 0.65:
		next_stage = 2
	elif ratio >= 0.25:
		next_stage = 1
	if next_stage != stage:
		stage = next_stage
		_rebuild_mesh()


func harvest() -> bool:
	if stage < 3:
		var pct := int(clampf((_elapsed / regrow_seconds) * 100.0, 0.0, 99.0))
		GameState.log_message("Still regrowing (%d%%) — wait a moment or sleep." % pct)
		return false

	if kind == Kind.MUSHROOM:
		if not GameState.spend_energy(1):
			return false
		GameState.add_item("Mushroom", 1)
		GameState.log_message("Gathered +1 Mushroom! Regrows soon or overnight.")
	else:
		if not GameState.spend_energy(2):
			return false
		GameState.add_item("Timber", 2)
		GameState.log_message("Chopped tree: +2 Timber! Sapling will regrow.")

	stage = 0
	_elapsed = 0.0
	_rebuild_mesh()
	return true


func _on_day_changed(_day: int, _season: String) -> void:
	if stage < 3:
		stage = 3
		_elapsed = 0.0
		_rebuild_mesh()


func _rebuild_mesh() -> void:
	for c in _visual_root.get_children():
		c.queue_free()

	if kind == Kind.MUSHROOM:
		_collider.disabled = (stage == 0)
		if stage == 0:
			return
		var sc := 0.45 if stage == 1 else (0.72 if stage == 2 else 1.0)
		var stem := MeshInstance3D.new()
		var sm := CylinderMesh.new()
		sm.top_radius = 0.11 * sc
		sm.bottom_radius = 0.14 * sc
		sm.height = 0.28 * sc
		stem.mesh = sm
		stem.material_override = _mat(Color(1.0, 0.95, 0.80))
		stem.position.y = 0.14 * sc
		stem.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		_visual_root.add_child(stem)

		var cap := MeshInstance3D.new()
		var cm := SphereMesh.new()
		cm.radius = 0.28 * sc
		cm.height = 0.24 * sc
		cap.mesh = cm
		cap.material_override = _mat(Color(0.95, 0.36, 0.26))
		cap.position.y = 0.30 * sc
		cap.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		_visual_root.add_child(cap)
		return

	# Tree (Oak or Pine)
	_collider.disabled = false
	var stump := MeshInstance3D.new()
	var stm := CylinderMesh.new()
	stm.top_radius = 0.26
	stm.bottom_radius = 0.32
	stm.height = 0.42
	stump.mesh = stm
	stump.material_override = _mat(Color(0.45, 0.27, 0.18))
	stump.position.y = 0.21
	stump.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	_visual_root.add_child(stump)

	if stage == 0:
		return

	if stage == 1:
		var sap_stem := MeshInstance3D.new()
		var ssm := CylinderMesh.new()
		ssm.top_radius = 0.06
		ssm.bottom_radius = 0.08
		ssm.height = 0.55
		sap_stem.mesh = ssm
		sap_stem.material_override = _mat(Color(0.42, 0.28, 0.19))
		sap_stem.position.y = 0.55
		_visual_root.add_child(sap_stem)

		var bud := MeshInstance3D.new()
		var bm := SphereMesh.new()
		bm.radius = 0.34
		bud.mesh = bm
		bud.material_override = _mat(Color(0.40, 0.78, 0.32))
		bud.position.y = 0.92
		bud.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		_visual_root.add_child(bud)
		return

	var sc := 0.65 if stage == 2 else 1.0
	var trunk := MeshInstance3D.new()
	var tm := CylinderMesh.new()
	tm.top_radius = 0.22 * sc
	tm.bottom_radius = 0.30 * sc
	tm.height = 1.65 * sc
	trunk.mesh = tm
	trunk.material_override = _mat(Color(0.44, 0.26, 0.17))
	trunk.position.y = 0.85 * sc
	trunk.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	_visual_root.add_child(trunk)

	if kind == Kind.PINE:
		for i in 3:
			var cone := MeshInstance3D.new()
			var cmesh := CylinderMesh.new()
			cmesh.top_radius = 0.02
			cmesh.bottom_radius = (1.15 - i * 0.24) * sc
			cmesh.height = 1.2 * sc
			cone.mesh = cmesh
			cone.material_override = _mat(Color(0.14, 0.45, 0.26) if i < 2 else Color(0.22, 0.58, 0.30))
			cone.position.y = (1.55 + i * 0.72) * sc
			cone.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			_visual_root.add_child(cone)
	else:
		var offsets := [
			[Vector3(0.0, 2.05 * sc, 0.0), 0.95 * sc, Color(0.24, 0.56, 0.27)],
			[Vector3(0.32 * sc, 2.45 * sc, 0.18 * sc), 0.72 * sc, Color(0.36, 0.72, 0.30)],
			[Vector3(-0.28 * sc, 2.55 * sc, -0.15 * sc), 0.56 * sc, Color(0.56, 0.84, 0.36)],
		]
		for row in offsets:
			var crown := MeshInstance3D.new()
			var sm := SphereMesh.new()
			sm.radius = row[1]
			crown.mesh = sm
			crown.material_override = _mat(row[2])
			crown.position = row[0]
			crown.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			_visual_root.add_child(crown)


func _mat(col: Color) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = col
	m.roughness = 0.82
	return m
