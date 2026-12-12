// Floating architectural workflow: the 18 execution activities, in site order, with the zone of the
// floor plate each one works in. Frame ranges live in workflow-floating-sequence.json (written
// alongside the frame assets).
export const floatingStages = [
  { title: "Civil Work", zone: "Washroom bay", text: "Masonry dwarf walls are laid block by block and capped, setting out the washroom bay before any services go in." },
  { title: "Plumbing Work", zone: "Wet walls & ceiling void", text: "The soil stack, high-level drain and supply lines are brought in section by section, coupled, and dropped down the walls to each wet point while the structure is still open." },
  { title: "Electrical Conduit Work", zone: "Ceiling void & walls", text: "A cable tray is hung below the slab, conduits run across the soffit to every light point, and drops are fixed down the walls to the switch and socket positions." },
  { title: "HVAC & AC Work", zone: "Ceiling void", text: "The main duct is threaded in and joined flange to flange, the fan-coil unit is connected, and branches and diffusers are lifted into place beside the earlier services." },
  { title: "Flooring & Tiling", zone: "Floor plate & washroom", text: "A levelling bed is spread across the structural slab, then tiles are carried in and set down row by row to a consistent grid, and the washroom wet wall is tiled over its supply pipe." },
  { title: "False Ceiling Work", zone: "Whole floor", text: "Hangers, perimeter trim, main runners and cross tees form a levelled grid; panels are then lifted into it one by one, closing the ceiling void over the services." },
  { title: "Carpentry & Woodwork", zone: "Entrance, windows & reception", text: "The door set, window linings, battens for the wall panelling and the reception counter are fitted true to line and level." },
  { title: "Wall Finishing & Putty", zone: "All walls", text: "Walls are filled and levelled to a smooth, even base, burying the conduit drops and their boxes behind the finish." },
  { title: "Painting & Polishing", zone: "Walls, door & counter", text: "Finish coats are rolled onto the prepared walls, and the timber door and counter top are sealed and polished." },
  { title: "Wallpaper & Wall Panelling", zone: "Entrance wall & window piers", text: "Wallpaper is hung in aligned drops by the entrance and fluted timber panels are fixed to their battens between the windows." },
  { title: "Kitchen & Wardrobe Installation", zone: "Pantry & storage wall", text: "Pantry cabinets, worktop and wall units are positioned and levelled, enclosing the plumbing points, and full-height wardrobe units are set against the wall." },
  { title: "Glass & Aluminium Work", zone: "Windows & washroom", text: "Aluminium window frames and glazing are fitted into the openings, and glazed screens are set on the washroom dwarf walls." },
  { title: "Metal Fabrication", zone: "Reception", text: "A fabricated bronze fin screen is assembled behind the reception counter, with the door pull and counter foot rail fixed in place." },
  { title: "Electrical & Lighting Installation", zone: "Ceiling, reception & walls", text: "Light fixtures are lifted into the ceiling, pendants are lowered over the counter, switch and socket plates are fitted, and the circuits are energised." },
  { title: "Sanitaryware & Bathroom Fittings", zone: "Washroom & pantry", text: "The WC, basin, tap and mirror are fixed in the washroom and connected to the concealed supply, and the sink and tap are set into the pantry worktop." },
  { title: "Furniture Installation", zone: "Workspace, lounge & reception", text: "Workstations and task chairs, lounge seating and counter stools are brought in, placed to the layout and levelled." },
  { title: "Curtains, Blinds & Carpets", zone: "Windows & entrance", text: "Roller blinds and curtains are hung at the windows and the entrance rug is rolled out, adding light control and warmth." },
  { title: "Decorative & Furnishing Work", zone: "Throughout", text: "Planters, artwork, cushions, counter pieces and a floor lamp complete the interior ahead of handover." },
];
