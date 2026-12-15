extends Node
## Global game state, economy, calendar, inventory, and signals for Honeybell Cove 3D.

signal stats_changed
signal message_logged(text: String)
signal day_changed(day: int, season_name: String)
signal world_refresh_requested

const SEASONS: Array[String] = ["Bloom", "Sun", "Amber", "Frost"]
const TOOL_NAMES: Array[String] = ["Hoe", "Seeds", "Water", "Axe", "Harvest"]
const CROPS: Array[Dictionary] = [
	{"name": "Radish", "days": 2, "seed_cost": 4, "sell": 14, "regrows": false, "color": Color(0.98, 0.33, 0.38)},
	{"name": "Corn", "days": 3, "seed_cost": 7, "sell": 26, "regrows": true, "color": Color(1.0, 0.80, 0.27)},
	{"name": "Berry", "days": 4, "seed_cost": 10, "sell": 39, "regrows": true, "color": Color(0.75, 0.52, 0.98)},
	{"name": "Pumpkin", "days": 5, "seed_cost": 15, "sell": 58, "regrows": false, "color": Color(0.98, 0.52, 0.15)},
]

var day: int = 1
var season_idx: int = 0
var minute: float = 420.0 # Starts at 07:00
var gold: int = 50
var energy: int = 24
var max_energy: int = 24

var selected_tool: int = 0
var selected_seed: int = 0
var seeds: Array[int] = [6, 2, 0, 0]
var bag: Dictionary = {
	"Radish": 0,
	"Corn": 0,
	"Berry": 0,
	"Pumpkin": 0,
	"Timber": 0,
	"Mushroom": 0,
}

# Farm plot dictionary keyed by Vector2i(tx, tz):
# { "tilled": bool, "watered": bool, "crop_id": int (-1 if none), "age": int }
var farm_plots: Dictionary = {}


func season_name() -> String:
	return SEASONS[season_idx % SEASONS.size()]


func time_string() -> String:
	var m := int(minute) % 1440
	return "%02d:%02d" % [m / 60, m % 60]


func log_message(text: String) -> void:
	message_logged.emit(text)


func select_tool(idx: int) -> void:
	selected_tool = clampi(idx, 0, TOOL_NAMES.size() - 1)
	stats_changed.emit()


func cycle_seed() -> void:
	selected_seed = (selected_seed + 1) % CROPS.size()
	log_message("Selected %s seeds (%d left)" % [CROPS[selected_seed]["name"], seeds[selected_seed]])
	stats_changed.emit()


func spend_energy(cost: int = 1) -> bool:
	if energy < cost:
		log_message("Low energy! Sleep at your Cottage to restore energy.")
		return false
	energy -= cost
	stats_changed.emit()
	return true


func add_item(item_name: String, qty: int = 1) -> void:
	bag[item_name] = int(bag.get(item_name, 0)) + qty
	stats_changed.emit()


func buy_seed(seed_idx: int) -> void:
	var c: Dictionary = CROPS[seed_idx]
	var cost: int = c["seed_cost"]
	if gold < cost:
		log_message("Need %d gold for %s seeds." % [cost, c["name"]])
		return
	gold -= cost
	seeds[seed_idx] += 1
	selected_seed = seed_idx
	selected_tool = 1
	log_message("Bought 1 %s seed (-%dg)." % [c["name"], cost])
	stats_changed.emit()


func ship_all_harvest() -> void:
	var total := 0
	var count := 0
	for c in CROPS:
		var cname: String = c["name"]
		var qty := int(bag.get(cname, 0))
		if qty > 0:
			total += qty * int(c["sell"])
			count += qty
			bag[cname] = 0
	for extra_name in ["Timber", "Mushroom"]:
		var qty2 := int(bag.get(extra_name, 0))
		if qty2 > 0:
			var unit := 6 if extra_name == "Timber" else 9
			total += qty2 * unit
			count += qty2
			bag[extra_name] = 0
	if count == 0:
		log_message("Nothing in your backpack to ship yet.")
		return
	gold += total
	log_message("Shipped %d item(s) for +%d gold!" % [count, total])
	stats_changed.emit()


func advance_day() -> void:
	day += 1
	season_idx = ((day - 1) / 7) % SEASONS.size()
	minute = 360.0 # 06:00
	energy = max_energy

	var ready_count := 0
	for k in farm_plots.keys():
		var p: Dictionary = farm_plots[k]
		if int(p["crop_id"]) >= 0 and bool(p["watered"]):
			p["age"] = int(p["age"]) + 1
			var c: Dictionary = CROPS[int(p["crop_id"])]
			if int(p["age"]) >= int(c["days"]):
				ready_count += 1
		p["watered"] = false

	day_changed.emit(day, season_name())
	world_refresh_requested.emit()
	stats_changed.emit()
	log_message("Good morning! %s Day %d · %d crop(s) ready to harvest." % [season_name(), ((day - 1) % 7) + 1, ready_count])
