extends CanvasLayer
## Stardew-inspired HUD overlay for Honeybell Cove 3D.

@onready var status_label: Label = $Panel/VBox/StatusLabel
@onready var energy_bar: ProgressBar = $Panel/VBox/EnergyBar
@onready var bag_label: Label = $Panel/VBox/BagLabel
@onready var toast_label: Label = $ToastLabel
@onready var hotbar_row: HBoxContainer = $Hotbar/Row
@onready var seed_btn: Button = $Actions/SeedBtn

var _toast_timer: float = 0.0
var _tool_buttons: Array[Button] = []


func _ready() -> void:
	GameState.stats_changed.connect(_refresh)
	GameState.message_logged.connect(_show_toast)

	for i in GameState.TOOL_NAMES.size():
		var btn := Button.new()
		btn.text = "%d · %s" % [i + 1, GameState.TOOL_NAMES[i]]
		btn.pressed.connect(func() -> void: GameState.select_tool(i))
		hotbar_row.add_child(btn)
		_tool_buttons.append(btn)

	seed_btn.pressed.connect(func() -> void: GameState.cycle_seed())
	$Actions/BuyBtn.pressed.connect(func() -> void: GameState.buy_seed(GameState.selected_seed))
	$Actions/ShipBtn.pressed.connect(func() -> void: GameState.ship_all_harvest())
	$Actions/SleepBtn.pressed.connect(func() -> void: GameState.advance_day())

	_refresh()


func _process(delta: float) -> void:
	status_label.text = "%s Day %d · %s · %dg" % [
		GameState.season_name(),
		((GameState.day - 1) % 7) + 1,
		GameState.time_string(),
		GameState.gold
	]
	if _toast_timer > 0.0:
		_toast_timer -= delta
		if _toast_timer <= 0.0:
			toast_label.text = ""


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("tool_next"):
		GameState.select_tool((GameState.selected_tool + 1) % GameState.TOOL_NAMES.size())
	elif event is InputEventKey and event.pressed and not event.echo:
		var k := (event as InputEventKey).keycode
		if k >= KEY_1 and k <= KEY_5:
			GameState.select_tool(k - KEY_1)


func _refresh() -> void:
	energy_bar.max_value = GameState.max_energy
	energy_bar.value = GameState.energy

	var c: Dictionary = GameState.CROPS[GameState.selected_seed]
	seed_btn.text = "Seed: %s (%d)" % [c["name"], GameState.seeds[GameState.selected_seed]]

	var bag_parts: Array[String] = []
	for item_name in GameState.bag.keys():
		var qty := int(GameState.bag[item_name])
		if qty > 0:
			bag_parts.append("%s×%d" % [item_name, qty])
	bag_label.text = "Bag: " + (", ".join(bag_parts) if bag_parts.size() > 0 else "Empty")

	for i in _tool_buttons.size():
		_tool_buttons[i].modulate = Color(1.0, 0.92, 0.55) if i == GameState.selected_tool else Color(1.0, 1.0, 1.0)


func _show_toast(text: String) -> void:
	toast_label.text = text
	_toast_timer = 4.0
