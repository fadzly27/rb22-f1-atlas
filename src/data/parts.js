export const CATEGORIES = {
  aero:    { label: 'Aerodynamics', color: '#38bdf8' },
  power:   { label: 'Power Unit & ERS', color: '#f97316' },
  chassis: { label: 'Chassis & Safety', color: '#a855f7' },
  mech:    { label: 'Mechanical & Grip', color: '#22c55e' },
  elec:    { label: 'Electronics & Sensors', color: '#eab308' }
};

export const TEAM_STATUS = {
  custom:   { label: 'Unique to Each Team', short: 'Custom Team', color: '#38bdf8' },
  shared:   { label: 'Manufacturer / Customer', short: 'Shared / Customer', color: '#f97316' },
  standard: { label: 'Identical Across Grid (FIA)', short: 'FIA Standard', color: '#a855f7' }
};

export const PARTS = [
  // 01
  {
    id: 'front-wing', num: 1, name: 'Active Front Wing (2026)', category: 'aero', teamStatus: 'custom',
    photo: './photos/front-wing.jpg?v=5', photoTitle: 'Oracle Red Bull Racing RB22 Active Front Wing & Multi-Element Flaps',
    photoGuide: [
      { x: 54, y: 78, title: 'Carbon Main Plane', desc: 'The lowest primary aerofoil that slices through undisturbed clean air first.' },
      { x: 24, y: 67, title: 'Multi-Element Active Flaps', desc: 'Steep in corners (Z-Mode) for front grip, flattened on straights (X-Mode) to slash drag.' },
      { x: 90, y: 62, title: 'Sculpted Endplates', desc: 'Channel turbulent front-tyre wake cleanly outward around the wheels (outwash).' }
    ],
    tagline: '2026 Active Aero front wing (Z-Mode & X-Mode) — the first component to slice through undisturbed air.',
    specs: [{ label: '2026 Aero', value: 'X / Z Mode' }, { label: 'Downforce', value: '~25–30%' }, { label: 'Material', value: 'Carbon Fiber' }],
    how: 'Works like an inverted aircraft wing. Under 2026 regulations, its upper flaps actively flatten on designated straights (X-Mode) to minimize drag and save battery energy, then snap shut for corners (Z-Mode) to pin the front tyres down.',
    steps: [
      'Z-Mode (Corner): Flaps angle steeply to press the front tyres firmly into the asphalt.',
      'X-Mode (Straight): Front and rear flaps flatten simultaneously to maximize top speed.',
      'Curved endplates steer clean airflow around the rotating front tyres toward the floor and sidepods.'
    ],
    teamDiff: '100% bespoke to every team — Red Bull, Ferrari, McLaren, and Mercedes constantly evolve their flap curvature and endplate footplates circuit by circuit.',
    related: ['nose', 'floor', 'diffuser'],
    anchor: [-2.45, 0.16, 0]
  },
  // 02
  {
    id: 'nose', num: 2, name: 'Nose Cone (Crash Structure)', category: 'chassis', teamStatus: 'custom',
    photo: './photos/nose.jpg?v=5', photoTitle: 'Oracle Red Bull Racing RB22 #3 Carbon Nose Cone (Ford Racing)',
    photoGuide: [
      { x: 52, y: 73, title: 'Aerodynamic Nose Tip', desc: 'Tapered RB22 nose tip featuring a small driver-cooling intake duct.' },
      { x: 49, y: 55, title: 'Carbon Honeycomb Crush Zone', desc: 'Engineered to collapse progressively in frontal impacts to absorb crash energy.' },
      { x: 41, y: 13, title: 'Quick-Release Bulkhead Mount', desc: 'Locked with rapid-release pins so mechanics can swap the nose in ~8 seconds.' }
    ],
    tagline: 'Carbon-honeycomb frontal crash structure and airflow guide attached directly to the front bulkhead.',
    specs: [{ label: 'Role', value: 'Crash + Aero' }, { label: 'Pit Swap', value: '~8–10 sec' }, { label: 'Material', value: 'Carbon Honeycomb' }],
    how: 'Connects the front wing to the carbon survival cell. Its layered carbon-honeycomb core is engineered to crush in a controlled sequence during frontal crashes before impact forces reach the driver’s legs.',
    steps: [
      'Must pass stringent FIA dynamic frontal crash tests before being homologated to race.',
      'Slim, sculpted underside feeds undisturbed high-energy air straight toward the floor T-tray.',
      'The entire nose cone and front wing can be replaced as one module during a pit stop.'
    ],
    teamDiff: 'Every constructor designs its own nose profile — balancing structural crash-test stiffness with slim aerodynamic packaging.',
    related: ['front-wing', 'pitot', 'monocoque'],
    anchor: [-1.75, 0.34, 0]
  },
  // 03
  {
    id: 'pitot', num: 3, name: 'Pitot Tube & Aero Sensors', category: 'elec', teamStatus: 'custom', internal: true,
    photo: './photos/pitot.jpg?v=4', photoTitle: 'F1 Nose-Mounted Multi-Hole Pitot Tube & Kiel Pressure Probe',
    photoGuide: [
      { x: 44, y: 16, title: 'Multi-Hole Kiel Pitot Probe', desc: 'Measures true airspeed and crosswind yaw angle accurately above 300 km/h.' },
      { x: 51, y: 52, title: 'Carbon Mast & Braided Lines', desc: 'Routes ram-air pressure cleanly into the bulkhead away from boundary-layer air.' },
      { x: 66, y: 68, title: 'Pressure Transducer & Deutsch Plug', desc: 'Converts airflow pressure into real-time digital telemetry for the ECU and pit wall.' }
    ],
    tagline: 'Fighter-jet-style airspeed & yaw-angle sensor mast mounted cleanly on top of the forward nose bulkhead.',
    specs: [{ label: 'Measures', value: 'Airspeed & Yaw' }, { label: 'Location', value: 'Top Bulkhead' }, { label: 'Sample Rate', value: '>1,000 Hz' }],
    how: 'Just like on an aircraft wing, the Pitot probe compares direct stagnation pressure against static side pressure to calculate true airspeed, headwinds, and crosswind yaw angles in real time.',
    steps: [
      'Correlates wind-tunnel and CFD aerodynamic models against real on-track airflow.',
      'Detects sudden crosswinds that can destabilize downforce balance in fast corners.',
      'During Friday practice, teams also mount large "aero rakes" holding dozens of Kiel probes.'
    ],
    teamDiff: 'Each team shapes its own carbon mast and multi-port probe layout to avoid disturbing airflow entering the cockpit or airbox.',
    related: ['nose', 'ecu', 'front-wing'],
    anchor: [-1.12, 0.64, 0]
  },
  // 04
  {
    id: 'front-susp', num: 4, name: 'Front Suspension (Push / Pull-Rod)', category: 'mech', teamStatus: 'shared',
    photo: './photos/front-susp.jpg?v=5', photoTitle: 'Oracle Red Bull Racing RB22 Carbon Double Wishbone & Pull-Rod',
    photoGuide: [
      { x: 74, y: 38, title: 'Carbon Double Wishbones', desc: 'Aerofoil-shaped upper and lower carbon arms locating the front wheel upright.' },
      { x: 24, y: 52, title: 'Diagonal Pull / Push-Rod', desc: 'Transfers vertical wheel movement cleanly into the inboard spring/damper unit.' },
      { x: 44, y: 24, title: 'Inboard Torsion Bay', desc: 'Torsion bars, heave springs, and dampers hidden inside the chassis to eliminate drag.' }
    ],
    tagline: 'Aerofoil-profiled carbon wishbones that control tyre contact patch, anti-dive, and floor ride height.',
    specs: [{ label: 'Layout', value: 'Double Wishbone' }, { label: 'Springs', value: 'Inboard Torsion' }, { label: 'Anti-Dive', value: 'High' }],
    how: 'Uses a diagonal pull-rod or push-rod to transmit wheel loads to compact torsion bars and hydraulic dampers tucked inside the nose, leaving zero bulky coil springs exposed to airflow.',
    steps: [
      'Carbon arms are profiled like mini wings to condition airflow toward the sidepod inlets.',
      'Aggressive anti-dive geometry prevents the nose from pitching downward under 5G braking.',
      'Maintains a rock-steady aerodynamic platform for the underfloor throughout every corner.'
    ],
    teamDiff: 'Teams split between pull-rod and push-rod philosophies; customer teams are permitted to purchase front suspension packages from works suppliers.',
    related: ['steering-rack', 'tyres', 'rear-susp'],
    anchor: [-1.52, 0.32, 0.56]
  },
  // 05
  {
    id: 'brake-ducts', num: 5, name: 'Brake Ducts & Aero Wheel Covers', category: 'aero', teamStatus: 'custom', internal: true,
    photo: './photos/brake-ducts.jpg?v=1', photoTitle: 'F1 Multi-Channel Carbon Brake Duct Scoop & 18-Inch Aero Wheel Cover',
    photoGuide: [
      { x: 35, y: 39, title: 'Multi-Channel Carbon Scoop', desc: 'Channels cool air directly to the 1,000 °C rotor, caliper, and wheel rim.' },
      { x: 15, y: 55, title: 'Titanium Upright Bracket', desc: 'Anchors the complex carbon duct housing rigidly behind the front hub.' },
      { x: 76, y: 52, title: '18-Inch Aero Wheel Cover', desc: 'Smooths outboard wheel airflow to reduce turbulent wake for following cars.' }
    ],
    tagline: 'Intricate carbon cooling ducts inside each wheel hub that balance brake cooling and tyre rim temperature.',
    specs: [{ label: 'Role', value: 'Cooling + Aero' }, { label: 'Tyre Effect', value: 'Rim Heat Control' }, { label: 'Material', value: '2x2 Carbon Twill' }],
    how: 'Hidden behind every wheel, multi-channel carbon scoops feed high-speed air into the glowing brake discs and calipers while deliberately managing how much heat radiates outward into the rim to keep the Pirelli tyres in their grip window.',
    steps: [
      'Inlet blanking is adjusted per circuit (wide open at Bahrain/Singapore, taped down at Monza).',
      'Outboard wheel covers clean up chaotic spinning-wheel wake to improve close racing.',
      'Internal brake-drum airflow is one of the biggest secrets behind superior race-day tyre life.'
    ],
    teamDiff: 'Internal brake ducts are 100% bespoke team-developed parts (cannot be shared or bought), while exterior wheel covers follow strict FIA geometry.',
    related: ['brakes', 'tyres', 'front-susp'],
    anchor: [-1.52, 0.36, 0.68]
  },
  // 06
  {
    id: 'brakes', num: 6, name: 'Carbon-Carbon Brakes', category: 'mech', teamStatus: 'custom',
    photo: './photos/brakes.jpg?v=3', photoTitle: 'F1 Radially-Drilled Carbon-Carbon Brake Rotor & Titanium Bell',
    photoGuide: [
      { x: 20, y: 50, title: 'Carbon-Carbon Disc Rotor', desc: 'Requires glowing operating heat (400–1,000 °C) to deliver peak friction.' },
      { x: 84, y: 22, title: 'Radial Cooling Drillings', desc: 'Over 1,000 micro-drilled channels vent extreme braking heat outward.' },
      { x: 50, y: 24, title: 'Titanium Mounting Bell', desc: 'Couples the glowing carbon rotor securely to the wheel hub assembly.' }
    ],
    tagline: '1,000 °C carbon-carbon rotors capable of decelerating from 320 km/h to 80 km/h in ~2 seconds.',
    specs: [{ label: 'Peak Temp', value: '1,000 °C' }, { label: 'Deceleration', value: '5.0–5.5 G' }, { label: 'Rear System', value: 'Brake-by-Wire' }],
    how: 'Carbon-carbon discs and pads must run scorching hot (400–1,000 °C) to bite properly. At the rear axle, a Brake-by-Wire computer blends hydraulic caliper pressure seamlessly with 350 kW MGU-K electric harvesting.',
    steps: [
      'Drivers stamp on the brake pedal with over 120 kg of leg force entering heavy braking zones.',
      'More than 1,000 precision-drilled radial cooling holes expel intense thermal energy.',
      'Rear calipers are smaller because the MGU-K electric motor supplies massive braking torque.'
    ],
    teamDiff: 'Discs and calipers are supplied by Brembo or Carbon Industrie, while each team develops its own cooling layout and Brake-by-Wire software calibration.',
    related: ['brake-ducts', 'pedals', 'ers'],
    anchor: [-1.52, 0.33, 0.80]
  },
  // 07
  {
    id: 'tyres', num: 7, name: '18-Inch Pirelli Tyres', category: 'mech', teamStatus: 'standard',
    photo: './photos/tyres.jpg?v=3', photoTitle: 'Pirelli Formula 1 18-Inch Slick & Wet Compound Lineup',
    photoGuide: [
      { x: 35, y: 34, title: 'Soft (Red Sidewall)', desc: 'Softest, fastest qualifying compound with peak grip but highest wear.' },
      { x: 55, y: 14, title: 'Medium (Yellow) & Hard (White)', desc: 'Balanced and endurance slick compounds built for long race stints.' },
      { x: 84, y: 12, title: 'Inter (Green) & Wet (Blue)', desc: 'Grooved rain tyres engineered to clear standing water and prevent aquaplaning.' }
    ],
    tagline: 'The car’s only four contact patches with the track — 100% FIA spec-supplied to every team.',
    specs: [{ label: 'Slicks', value: 'Soft / Med / Hard' }, { label: 'Ideal Window', value: '90–115 °C' }, { label: 'Rim Size', value: '18-Inch' }],
    how: 'Soft viscoelastic rubber chemically keys into the asphalt surface once warmed into a narrow 90–115 °C operating window. For 2026, tyres are slightly narrower to trim unsprung weight and aerodynamic drag.',
    steps: [
      'Soft (Red) delivers maximum one-lap pace but degrades rapidly under heavy thermal load.',
      'Medium (Yellow) balances pace and durability; Hard (White) excels on abrasive tracks.',
      'Full Wet tyres evacuate dozens of litres of water per second at highway speeds.'
    ],
    teamDiff: '100% IDENTICAL across all teams (exclusive Pirelli FIA supply). Competitive advantage comes purely from suspension setup and thermal management.',
    related: ['wheel-nut', 'brakes', 'brake-ducts'],
    anchor: [-1.52, 0.33, 1.02]
  },
  // 08
  {
    id: 'wheel-nut', num: 8, name: 'Center-Lock Wheel Nut & Zylon Tethers', category: 'mech', teamStatus: 'custom', internal: true,
    photo: './photos/wheel-nut.jpg?v=1', photoTitle: 'Anodized Titanium F1 Center-Lock Wheel Nut, Spindle & Zylon Tether',
    photoGuide: [
      { x: 17, y: 52, title: 'Single Center-Lock Nut', desc: 'Unfastened and torqued by pneumatic wheel guns in under 1.8 seconds.' },
      { x: 46, y: 48, title: 'CNC Titanium Hub Spindle', desc: 'Features spring-loaded retention pawls so the nut can never spin loose at 350 km/h.' },
      { x: 77, y: 62, title: 'Zylon Safety Wheel Tether', desc: 'Three >10-tonne braided Zylon cables inside the wishbones prevent flying wheels.' }
    ],
    tagline: 'Sub-1.8-second pit-stop center-lock nut paired with triple Zylon retention tethers at every corner.',
    specs: [{ label: 'Pit Stop', value: '< 1.8 sec!' }, { label: 'Lock Torque', value: '~1,000+ Nm' }, { label: 'Tethers', value: '3× Zylon Cables' }],
    how: 'Instead of five road-car lug nuts, F1 uses a single captive center-lock nut permanently retained inside the wheel rim. Inside each suspension arm run three ultra-strong Zylon tethers anchoring the upright to the chassis during crashes.',
    steps: [
      'Left and right axles use opposite thread directions so wheel rotation never loosens the nut.',
      'Pneumatic wheel guns spin above 10,000 RPM to complete a four-tyre change under 2 seconds.',
      'Triple Zylon tethers absorb huge kinetic loads to keep detached wheels from entering grandstands.'
    ],
    teamDiff: 'Every team engineers its own nut spline profile, wheel gun ergonomics, and axle lead-in — shaving 0.2 seconds in pit lane can win a Grand Prix.',
    related: ['tyres', 'front-susp', 'brakes'],
    anchor: [-1.52, 0.34, 0.90]
  },
  // 09
  {
    id: 'pedals', num: 9, name: 'Pedal Box (120 kg Brake & Throttle)', category: 'mech', teamStatus: 'custom', internal: true,
    photo: './photos/pedals.jpg?v=4', photoTitle: 'CNC Billet Titanium F1 Brake & Carbon Throttle Pedal Box',
    photoGuide: [
      { x: 36, y: 26, title: 'CNC Titanium Brake Pedal', desc: 'Withstands 120–150 kgf of leg pressure under 5G braking; skeletonized for lightness.' },
      { x: 49, y: 51, title: 'Dual Hydraulic Master Cylinders', desc: 'Separates front and rear hydraulic brake circuits for balance and fail-safe safety.' },
      { x: 65, y: 34, title: 'Drive-by-Wire Carbon Throttle', desc: 'Electronic rotary sensor reads foot angle with zero mechanical cable lag.' }
    ],
    tagline: 'Only two pedals inside the narrow footwell (clutch lives on the steering wheel) — left-foot brake, right-foot throttle.',
    specs: [{ label: 'Brake Force', value: '120–150 kgf' }, { label: 'Pedal Count', value: '2 (Clutch on Wheel)' }, { label: 'Material', value: 'Titanium + Carbon' }],
    how: 'F1 drivers brake strictly with their left foot and modulate throttle with their right. The titanium brake pedal barely moves — it measures hydraulic pressure rather than travel so drivers can threshold-brake with millimeter precision.',
    steps: [
      'Under 5G deceleration, the driver’s own body weight surges forward to help push >120 kg onto the brake.',
      'Rear hydraulic pressure is modulated electronically (Brake-by-Wire) to complement MGU-K regen.',
      'Custom aluminum heel trays and pedal shapes are tailored to each driver’s race boots.'
    ],
    teamDiff: '100% bespoke per driver — some prefer a crisp short-travel throttle spring, while others favor progressive resistance and tailored foot cradles.',
    related: ['brakes', 'steering-rack', 'monocoque'],
    anchor: [-1.08, 0.32, 0]
  },
  // 10
  {
    id: 'steering-rack', num: 10, name: 'Steering Rack & Power Steering', category: 'mech', teamStatus: 'custom', internal: true,
    photo: './photos/steering-rack.jpg?v=1', photoTitle: 'CNC Titanium F1 Steering Rack, Hydraulic Servo & Carbon Column',
    photoGuide: [
      { x: 50, y: 67, title: 'CNC Titanium Rack & Pinion', desc: 'Translates steering-wheel rotation into front-wheel turn-in with zero play.' },
      { x: 36, y: 48, title: 'Hydraulic Rotary Servo Valve', desc: 'Provides hydraulic power assistance so drivers can turn under 5G aero loads.' },
      { x: 77, y: 30, title: 'Carbon Column & Quick-Release', desc: 'Collapsible safety shaft with rapid spline boss to detach the wheel in 2 seconds.' }
    ],
    tagline: 'Precision CNC titanium steering rack & hydraulic servo inside the bulkhead delivering razor-sharp front-end feel.',
    specs: [{ label: 'Assistance', value: 'Hydraulic Servo' }, { label: 'Hub Mount', value: 'Quick-Release' }, { label: 'Ratio', value: 'Circuit Tunable' }],
    how: 'Mounted cleanly inside the front bulkhead. Without high-pressure hydraulic power assistance, the immense aerodynamic downforce pressing on the front tyres would make the wheel almost impossible to turn at 250 km/h.',
    steps: [
      'Tight street circuits like Monaco use a special high-lock steering rack to navigate the hairpin.',
      'The telescopic carbon steering shaft collapses safely in severe frontal impacts.',
      'Engineers tune servo assist curves to match each driver’s preferred steering weight and feedback.'
    ],
    teamDiff: 'Every constructor develops its own hydraulic servo feel — Max Verstappen is famous for demanding a razor-sharp, ultra-direct front end.',
    related: ['steering', 'front-susp', 'hydraulics'],
    anchor: [-1.18, 0.36, 0]
  },
  // 11
  {
    id: 'steering', num: 11, name: 'Steering Wheel (Command Center)', category: 'elec', teamStatus: 'custom',
    photo: './photos/steering.jpg?v=3', photoTitle: 'Modern Carbon-Fiber F1 Steering Wheel with OLED & Rotary Dials',
    photoGuide: [
      { x: 52, y: 10, title: '15 Shift LEDs & OLED Display', desc: 'Shows RPM shift lights, gear, speed, lap delta, and live ERS battery state.' },
      { x: 88, y: 28, title: 'Thumb Rotaries (BBAL / DIFF)', desc: 'Adjusts front/rear brake balance and corner-entry differential mid-lap.' },
      { x: 52, y: 63, title: 'Strategy Mode Switches', desc: 'Controls Power Unit maps, ERS Overtake deployment, and tyre-wear presets.' }
    ],
    tagline: '1.3 kg carbon-fiber cockpit computer with OLED dash, 25+ inputs, shift paddles, and Overtake Mode.',
    specs: [{ label: 'Weight', value: '~1.3 kg' }, { label: 'Unit Cost', value: '$50k–$100k' }, { label: 'Controls', value: '25+ Inputs' }],
    how: 'Drivers continuously fine-tune Brake Balance, Differential locking, Active Aero (X/Z-Mode), and 350 kW Overtake Mode corner-by-corner without ever taking their hands off the grips.',
    steps: [
      'High-brightness OLED screen displays gear, delta time, brake temperatures, and FIA flag warnings.',
      'Rear carbon paddles operate the 8-speed seamless gearbox and dual/single race-start clutch.',
      'Ergonomic silicone grips are molded directly from 3D scans of the driver’s gloved hands.'
    ],
    teamDiff: 'Unique per team AND unique per driver — even teammates run completely different button colors, paddle shapes, and grip layouts.',
    related: ['steering-rack', 'ecu', 'ers'],
    anchor: [-0.62, 0.62, 0]
  },
  // 12
  {
    id: 'halo', num: 12, name: 'Titanium Halo', category: 'chassis', teamStatus: 'standard',
    photo: './photos/halo.jpg?v=3', photoTitle: 'F1 Grade-5 Titanium Halo Mounted on Carbon Cockpit',
    photoGuide: [
      { x: 16, y: 78, title: 'Titanium Chassis Mounts', desc: 'Bolted directly into reinforced carbon survival-cell anchors at three points.' },
      { x: 45, y: 42, title: 'Grade-5 Titanium Hoop', desc: 'Engineered to withstand a 125 kN (~12.7-tonne) vertical and oblique impact.' },
      { x: 72, y: 22, title: 'Roll Hoop & Airbox Junction', desc: 'Pairs with the roll structure to protect the driver’s head in rollovers.' }
    ],
    tagline: 'Grade-5 titanium cockpit protection structure rated to withstand 12.7 tonnes of impact force.',
    specs: [{ label: 'Material', value: 'Grade-5 Titanium' }, { label: 'Load Test', value: '125 kN (~12.7t)' }, { label: 'Weight', value: '~7 kg' }],
    how: 'Bolted to three heavily reinforced points on the carbon monocoque to deflect detached tyres, barriers, or airborne cars away from the driver’s helmet.',
    steps: [
      'The structural titanium core is 100% FIA-homologated and identical across every car on the grid.',
      'Because human eyes sit on either side of the slim central pillar, binocular vision sees right past it.',
      'Teams bond thin carbon aerodynamic fairings over the titanium to tidy airflow toward the rear.'
    ],
    teamDiff: 'The titanium safety hoop itself is 100% standard across all teams; only the thin non-structural carbon aero fairing varies.',
    related: ['monocoque', 'seat', 'airbox'],
    anchor: [-0.36, 0.86, 0]
  },
  // 13
  {
    id: 'seat', num: 13, name: 'Custom Carbon Seat & HANS', category: 'chassis', teamStatus: 'custom', internal: true,
    photo: './photos/seat.jpg?v=4', photoTitle: 'Custom-Molded Carbon-Fiber F1 Driver Seat & HANS Collar',
    photoGuide: [
      { x: 23, y: 38, title: '3D-Molded Carbon Shell', desc: 'Custom-formed to each driver’s spine, ribs, and hips with FIA impact foam.' },
      { x: 41, y: 61, title: '6-Point Harness & Extraction Loops', desc: 'Allows medical teams to lift the driver out still seated cleanly if injured.' },
      { x: 77, y: 66, title: 'HANS Collar (Head & Neck Support)', desc: 'Carbon yoke tethered to the helmet to prevent basilar skull fractures in crashes.' }
    ],
    tagline: 'Driver-molded reclined carbon bucket seat + HANS collar holding the driver locked tight at 5G.',
    specs: [{ label: 'Seat Weight', value: '~1.5–2 kg' }, { label: 'Harness', value: 'FIA 6-Point' }, { label: 'Safety', value: 'Removable Shell' }],
    how: 'Before each season, drivers sit inside a vacuum-sealed bead bag to cast an exact 3D mold of their body. The resulting ~1.8 kg carbon bucket supports the driver through brutal 5G lateral cornering without shifting.',
    steps: [
      'Six-point Sabelt harness straps pin the driver solidly to the chassis to feel every tyre twitch.',
      'The carbon HANS device prevents the driver’s head from whipping violently forward during heavy crashes.',
      'Quick-release anchor bolts let trackside doctors extract the entire seat with the driver inside.'
    ],
    teamDiff: '100% unique to one individual driver — even a teammate cannot sit comfortably inside another driver’s seat!',
    related: ['monocoque', 'halo', 'driver-drink'],
    anchor: [-0.28, 0.34, 0]
  },
  // 14
  {
    id: 'fire-safety', num: 14, name: 'FIA Fire Extinguisher & HV Safety', category: 'chassis', teamStatus: 'standard', internal: true,
    photo: './photos/fire-safety.jpg?v=1', photoTitle: 'FIA Automatic Fire Suppression Bottle, HV Status LEDs & Marshal E-Stop',
    photoGuide: [
      { x: 35, y: 50, title: 'FIA Fire Suppression Bottle', desc: 'Discharges extinguishing agent simultaneously into both cockpit and engine bay.' },
      { x: 63, y: 60, title: 'HV ERS Status LED Pod', desc: 'Green = safe for marshals to touch; Red = high-voltage electrical danger!' },
      { x: 65, y: 83, title: 'Marshal E-Stop / Neutral Pull', desc: 'Allows trackside marshals to cut power and engage Neutral to push the car.' }
    ],
    tagline: 'Plumbed-in cockpit & engine fire suppression bottle + high-voltage ERS safety LEDs and marshal cutoffs.',
    specs: [{ label: 'Zones', value: 'Cockpit + Engine' }, { label: 'HV Status', value: 'Green / Red LED' }, { label: 'External', value: 'E (Fire) & N (Gear)' }],
    how: 'Tucked safely inside the survival cell, a pressurized fire extinguisher fires through twin nozzle loops into the cockpit and Power Unit at the push of a button. With 2026’s 350 kW high-voltage hybrid system, bright status LEDs warn marshals instantly if the chassis is electrically live.',
    steps: [
      'Green LED ahead of the cockpit confirms zero electrical isolation fault (safe for marshals to touch).',
      'If the LED flashes red, the driver must jump completely clear without touching car and ground together.',
      'External "N" and "E" switches let marshals disengage gear and trigger fire suppression from outside.'
    ],
    teamDiff: 'Safety standards, HV warning LEDs, and external marshal switch markings are 100% FIA-mandated across the entire grid.',
    related: ['monocoque', 'ers', 'adr-loom'],
    anchor: [-0.50, 0.30, 0.14]
  },
  // 15
  {
    id: 'driver-drink', num: 15, name: 'Driver Drink, Radio & Biometric Gloves', category: 'elec', teamStatus: 'custom', internal: true,
    photo: './photos/driver-drink.jpg?v=1', photoTitle: 'F1 Kevlar Hydration System, Peristaltic Pump, Biometric Gloves & Radio Antenna',
    photoGuide: [
      { x: 16, y: 52, title: 'Kevlar Drink Pouch & Mini Pump', desc: 'Holds ~1.5 L of electrolyte drink pumped straight to a helmet bite-valve.' },
      { x: 61, y: 51, title: 'FIA Biometric Racing Gloves', desc: 'Sensors stitched into the palm stream live heart rate & blood oxygen to medics!' },
      { x: 92, y: 52, title: 'Carbon Radio & Telemetry Mast', desc: 'Maintains crystal-clear pit-wall radio audio around the entire circuit.' }
    ],
    tagline: 'Cockpit hydration pouch & pump, circuit radio antenna, and FIA biometric telemetry gloves.',
    specs: [{ label: 'Capacity', value: '~1.5 Litres' }, { label: 'Cockpit Heat', value: '50–60 °C' }, { label: 'Biometrics', value: 'Pulse + SpO2' }],
    how: 'Drivers sweat away 2–3 kg of body weight during a hot Grand Prix inside a 50 °C cockpit. Pressing the "DRINK" button on the steering wheel activates a miniature electric pump feeding water through a silicone tube into the helmet.',
    steps: [
      'Sitting near hot electronics and chassis bulkheads, the drink often warms up like hot tea by lap 50!',
      'Fireproof Nomex gloves contain FIA-mandated optical biometric sensors that alert medical crews instantly in a crash.',
      'Slim carbon roof/deck antennas keep voice communications crisp at 350 km/h.'
    ],
    teamDiff: 'Teams package the hydration pouch wherever weight balance benefits most, while biometric glove telemetry follows strict FIA medical specs.',
    related: ['seat', 'steering', 'ecu'],
    anchor: [-0.32, 0.34, -0.18]
  },
  // 16
  {
    id: 'monocoque', num: 16, name: 'Monocoque (Survival Cell)', category: 'chassis', teamStatus: 'custom',
    photo: './photos/monocoque.jpg?v=3', photoTitle: 'Bare Woven Carbon-Fiber F1 Monocoque Survival Cell Tub',
    photoGuide: [
      { x: 20, y: 66, title: 'Front Bulkhead', desc: 'Forward structural face anchoring the nose cone, front suspension, and pedal box.' },
      { x: 64, y: 34, title: 'Driver Cockpit Tub', desc: 'Ultra-rigid carbon-Kevlar cocoon where the driver sits semi-reclined.' },
      { x: 80, y: 50, title: 'Zylon Anti-Intrusion Sidewalls', desc: 'Layered composite panels preventing sharp debris from piercing the cockpit.' }
    ],
    tagline: 'Autoclave-cured carbon-Kevlar survival cell protecting the driver and forming the car’s central backbone.',
    specs: [{ label: 'Material', value: 'Carbon + Kevlar' }, { label: 'Min Weight', value: '768 kg (2026)' }, { label: 'Construction', value: 'Autoclave Tub' }],
    how: 'Hand-laid from pre-impregnated carbon fiber and aluminum honeycomb then cured under immense autoclave pressure. It acts as both an impenetrable safety cocoon and the stiff structural spine linking front suspension to the V6 engine.',
    steps: [
      'Survives extreme FIA squeeze, penetration, and multi-angle impact tests.',
      'Houses the driver, pedal box, fire extinguisher, ADR black box, and Kevlar fuel cell.',
      'Zylon anti-intrusion panels line the cockpit flanks to stop carbon shards in T-bone collisions.'
    ],
    teamDiff: 'Must be designed and manufactured in-house by every constructor — defining center of gravity and front-chassis aero undercut space.',
    related: ['halo', 'sis', 'fuel-cell'],
    anchor: [-0.12, 0.60, 0]
  },
  // 17
  {
    id: 'mirrors', num: 17, name: 'Aero Wing Mirrors', category: 'aero', teamStatus: 'custom',
    photo: './photos/mirrors.jpg?v=4', photoTitle: 'Carbon-Fiber F1 Aero Wing Mirrors with Vortex Stays & Blind-Spot LEDs',
    photoGuide: [
      { x: 21, y: 36, title: 'Upper Aero Vortex Stay', desc: 'Shaped like a mini wing to push turbulent front-tyre wake away from the sidepods.' },
      { x: 17, y: 56, title: 'Blind-Spot Warning LEDs', desc: 'Integrated warning lights assist drivers when spray reduces rear visibility.' },
      { x: 74, y: 52, title: 'Carbon Shell & Stiff Stalk', desc: 'Ultra-lightweight and vibration-free even at 350 km/h down the main straight.' }
    ],
    tagline: 'Featherweight carbon wing mirrors that double as precision airflow conditioners ahead of the sidepods.',
    specs: [{ label: 'Mirror Glass', value: 'Min 200×60 mm' }, { label: 'Dual Role', value: 'Vision + Aero' }, { label: 'Material', value: 'Carbon Fiber' }],
    how: 'In Formula 1, not a single exterior millimeter is wasted. Mirror housings and mounting stays are carefully sculpted to condition dirty air coming off the front tyres and guide clean flow over the sidepods.',
    steps: [
      'FIA enlarged mandatory mirror surface area to reduce blind spots during wheel-to-wheel battles.',
      'Aero stays around the housing act as vortex generators stabilizing airflow down the car flanks.',
      'High-stiffness carbon stalks prevent vibration blur at peak speeds.'
    ],
    teamDiff: 'Every team develops unique mirror shells and stays — frequently pushing the creative boundaries of FIA bodywork rules.',
    related: ['sidepods', 'monocoque', 'halo'],
    anchor: [-0.36, 0.64, 0.48]
  },
  // 18
  {
    id: 'sis', num: 18, name: 'Side Impact Structures (SIS)', category: 'chassis', teamStatus: 'standard', internal: true,
    photo: './photos/sis.jpg?v=4', photoTitle: 'FIA-Standard Carbon-Kevlar Side Impact Crash Spars (SIS)',
    photoGuide: [
      { x: 28, y: 55, title: 'CNC Titanium Root Flange', desc: 'Bolted solidly onto the monocoque side to transmit side-crash loads into the tub.' },
      { x: 71, y: 56, title: 'Multi-Ply Carbon-Kevlar Wall', desc: 'Engineered to crush progressively and absorb severe T-bone impact energy.' },
      { x: 56, y: 33, title: 'Upper & Lower Crash Spars', desc: 'Mandatory FIA-spec twin spars concealed inside the left and right sidepods.' }
    ],
    tagline: 'Four FIA-spec hollow carbon-Kevlar crash spars protruding from the monocoque to absorb side impacts.',
    specs: [{ label: 'Quantity', value: '4 Spars (2/Side)' }, { label: 'FIA Status', value: 'Spec Design' }, { label: 'Role', value: 'T-Bone Protection' }],
    how: 'Hidden beneath the sculpted sidepod bodywork, upper and lower oval composite tubes jut laterally from the survival cell to dissipate massive energy before another car’s nose can reach the driver.',
    steps: [
      'Uses a mandatory FIA standard construction so every driver enjoys equal side-impact protection.',
      'The exact placement of the upper spar heavily dictates how teams sculpt their sidepod inlets.',
      'Must pass grueling oblique and direct lateral impact tests prior to the season.'
    ],
    teamDiff: 'The internal crash spars are 100% identical across the grid, but aero teams wrap radically different sidepod bodywork around them (such as Red Bull’s overbite inlet).',
    related: ['monocoque', 'sidepods', 'radiators'],
    anchor: [-0.04, 0.34, 0.42]
  },
  // 19
  {
    id: 'airbox', num: 19, name: 'Roll Hoop, Airbox & T-Cam', category: 'chassis', teamStatus: 'custom',
    photo: './photos/airbox.jpg?v=4', photoTitle: 'Carbon Roll Hoop Airbox Intake & Iconic Yellow Broadcast T-Cam',
    photoGuide: [
      { x: 49, y: 14, title: 'Broadcast T-Cam (Yellow / Black)', desc: 'Official FOM HD onboard camera — yellow identifies the team’s second car, black the first.' },
      { x: 51, y: 46, title: 'Triangular Roll Hoop Core', desc: 'Primary rollover structure supporting >10 tonnes to protect the driver if inverted.' },
      { x: 44, y: 48, title: 'Engine & Cooler Airbox Duct', desc: 'Feeds high-pressure ram air directly to the V6 turbo and gearbox oil cooler.' }
    ],
    tagline: 'Primary rollover structure above the driver’s head housing the V6 engine air intake and F1 T-Cam.',
    specs: [{ label: 'Rollover Load', value: '>10 Tonnes' }, { label: 'Camera', value: 'FOM HD T-Cam' }, { label: 'Air Feed', value: 'V6 + Oil Cooler' }],
    how: 'Rising directly behind the helmet, the roll hoop protects the driver if the car flips upside down while its internal divided carbon duct channels clean high-speed air into the V6 plenum and auxiliary oil coolers.',
    steps: [
      'Every team runs one black T-Cam (car #1) and one neon-yellow T-Cam (car #2) so fans can tell drivers apart.',
      'Internal carbon ribs triangulate the hoop against huge vertical, lateral, and longitudinal crash loads.',
      'Delivers pressurized "ram air" straight into the carbon intake plenum on top of the V6 engine.'
    ],
    teamDiff: 'Airbox aperture shapes vary visibly — Red Bull and Mercedes favor wide oval ducts, whereas Ferrari runs a sleek triangular profile.',
    related: ['halo', 'power-unit', 'sidepods'],
    anchor: [0.06, 0.96, 0]
  },
  // 20
  {
    id: 'sidepods', num: 20, name: 'Sidepods & Engine Cover', category: 'aero', teamStatus: 'custom',
    photo: './photos/sidepods.jpg?v=5', photoTitle: 'Oracle Red Bull Racing RB22 Sculpted Sidepod Inlet & ORACLE Cowling',
    photoGuide: [
      { x: 16, y: 44, title: 'Overbite Cooling Inlet', desc: 'Scoops high-energy airflow cleanly into the angled radiators and intercoolers.' },
      { x: 20, y: 66, title: 'Deep Sidepod Undercut', desc: 'Guides fast, clean air tightly along the floor edges toward the rear.' },
      { x: 73, y: 56, title: 'Coke-Bottle Taper', desc: 'Shrink-wrapped rear bodywork opens maximum space to feed the diffuser.' }
    ],
    tagline: 'Sculpted carbon bodywork shrouding the radiators while accelerating clean airflow to the rear diffuser.',
    specs: [{ label: 'Houses', value: 'Radiators / SIS' }, { label: 'Aero Concept', value: 'Deep Undercut' }, { label: 'Cooling', value: 'Modular Louvres' }],
    how: 'Air enters the recessed front inlets to cool the tilted radiators inside, while the sculpted exterior downwash ramps drive fast airflow down onto the floor edges and around the rear "coke-bottle" taper.',
    steps: [
      'Red Bull’s signature overbite lip shields the cooling inlet from turbulent front-tyre wake.',
      'Interchangeable cooling louvre panels open wider at hot races like Singapore or Mexico.',
      'Tight rear shrink-wrapping maximizes airflow energy reaching the rear beam and diffuser.'
    ],
    teamDiff: 'One of the most visually distinct areas between Red Bull, Ferrari, McLaren, and Mercedes — continuously refined across the season.',
    related: ['radiators', 'sis', 'floor'],
    anchor: [0.35, 0.45, 0.62]
  },
  // 21
  {
    id: 'radiators', num: 21, name: 'Radiators & Intercooler', category: 'power', teamStatus: 'custom', internal: true,
    photo: './photos/radiators.jpg?v=4', photoTitle: 'F1 High-Density Aluminum Radiator Core, Carbon Shroud & AN Lines',
    photoGuide: [
      { x: 43, y: 42, title: 'High-Density Aluminum Core', desc: 'Rejects hundreds of kilowatts of heat from engine water, oil, and ERS cells.' },
      { x: 28, y: 36, title: 'Carbon Airflow Shroud', desc: 'Seals the inlet duct so 100% of incoming air passes through the cooling fins.' },
      { x: 56, y: 56, title: 'AN Fittings & Braided Hoses', desc: 'High-pressure aerospace lines circulating coolant directly to the V6 block.' }
    ],
    tagline: 'Ultra-compact tilted heat exchangers inside both sidepods cooling the V6, turbo charge air, oil & 350 kW ERS.',
    specs: [{ label: 'Coolant Temp', value: '~100–120 °C' }, { label: 'Material', value: 'Aluminum + Carbon' }, { label: 'Cools', value: 'ICE + ERS + Turbo' }],
    how: 'F1 hybrid powertrains generate colossal heat, yet aerodynamicists demand paper-thin sidepods. Engineers angle dense brazed-aluminum cores sharply inside the sidepods to fit maximum cooling surface inside minimal frontal area.',
    steps: [
      'Water and oil radiators keep the 1.6L V6 ICE and 8-speed gearbox within peak thermal limits.',
      'Air-to-air or water-to-air intercoolers chill compressed turbo air for denser combustion.',
      'Dedicated ERS coolers prevent the 350 kW lithium-ion battery from thermally derating.'
    ],
    teamDiff: 'Radiator angle, size, and packaging are 100% team-designed — directly determining how slim and aggressive the outer sidepods can be.',
    related: ['sidepods', 'power-unit', 'oil-tank'],
    anchor: [0.32, 0.34, 0.46]
  },
  // 22
  {
    id: 'fuel-cell', num: 22, name: 'Kevlar Fuel Cell (100% Sustainable)', category: 'power', teamStatus: 'custom', internal: true,
    photo: './photos/fuel-cell.jpg?v=4', photoTitle: 'FIA FT5 Crash-Proof Woven Kevlar F1 Fuel Bladder & Dry-Break Valve',
    photoGuide: [
      { x: 45, y: 62, title: 'FIA FT5 Kevlar Bladder', desc: 'Flexible puncture-proof Kevlar fuel bag tucked safely behind the driver seat.' },
      { x: 52, y: 46, title: 'Pump Hatch & FIA Flow Sensor', desc: 'Houses high-pressure collector pumps and the 2026 fuel-energy flow meter.' },
      { x: 70, y: 34, title: 'Dry-Break Filler & AN Lines', desc: 'Zero-spill quick-disconnect valve for loading 100% sustainable racing fuel.' }
    ],
    tagline: 'Crash-proof woven Kevlar fuel bladder behind the driver carrying 100% sustainable 2026 fuel.',
    specs: [{ label: 'Fuel Spec', value: '100% Sustainable' }, { label: '2026 Load', value: '~70–75 kg / Race' }, { label: 'Standard', value: 'FIA FT5 Kevlar' }],
    how: 'Located right at the car’s center of gravity between the reclined driver seat and the V6 engine. Built from ultra-tough flexible Kevlar with internal anti-slosh baffles so fuel weight never upsets cornering balance.',
    steps: [
      'Refuelling is banned during races — one tank must carry enough energy for the full 305 km distance.',
      'From 2026, 100% of fuel is synthesized from sustainable carbon-capture or bio-waste feedstocks.',
      'Self-sealing breakaway couplings shut instantly if the chassis separates in a major impact.'
    ],
    teamDiff: 'Each team molds its bladder to match the monocoque cavity and partners with a fuel supplier (ExxonMobil for Oracle Red Bull Racing).',
    related: ['oil-tank', 'monocoque', 'power-unit'],
    anchor: [0.18, 0.40, 0]
  },
  // 23
  {
    id: 'oil-tank', num: 23, name: 'Dry-Sump Oil Tank', category: 'power', teamStatus: 'shared', internal: true,
    photo: './photos/oil-tank.jpg?v=1', photoTitle: 'F1 Sculpted Carbon & TIG Titanium Dry-Sump Oil Tank with Sight Glass',
    photoGuide: [
      { x: 46, y: 46, title: 'Carbon-Titanium Baffled Tank', desc: 'Tall tank mounted ahead of the V6 so the engine block can sit ultra-low.' },
      { x: 56, y: 52, title: 'Oil Level Sight Glass', desc: 'Lets garage mechanics verify lubricant levels visually between sessions.' },
      { x: 66, y: 36, title: 'Scavenge & Pressure AN Lines', desc: 'Guarantees continuous high-pressure oil flow through 5G lateral corners.' }
    ],
    tagline: 'Tall carbon-titanium dry-sump lubrication tank between the fuel cell and V6 preventing oil starvation at 5G.',
    specs: [{ label: 'System', value: 'Dry-Sump Baffled' }, { label: 'Material', value: 'Carbon + Titanium' }, { label: 'RB22 Partner', value: 'Mobil 1' }],
    how: 'Unlike road cars with deep oil pans beneath the engine, F1 uses a dry-sump tank tucked right in front of the V6 — allowing the engine to sit almost flush with the floor while preventing oil surge under massive G-forces.',
    steps: [
      'Multi-stage scavenge pumps pull oil from the crankcase back into the swirl-pot tank to remove air bubbles.',
      'Bespoke synthetic Mobil 1 lubricant protects bearings at 15,000 RPM while minimizing friction losses.',
      'FIA strictly polices oil consumption limits so teams cannot burn oil as extra combustion fuel.'
    ],
    teamDiff: 'Developed tightly alongside the Power Unit — Red Bull Ford Powertrains works closely with Mobil 1 on custom low-friction chemistry.',
    related: ['power-unit', 'fuel-cell', 'radiators'],
    anchor: [0.40, 0.36, 0]
  },
  // 24
  {
    id: 'hydraulics', num: 24, name: 'Hydraulics & Pneumatic Valves', category: 'mech', teamStatus: 'custom', internal: true,
    photo: './photos/hydraulics.jpg?v=1', photoTitle: 'F1 >200 Bar CNC Hydraulic Valve Manifold & Carbon Pneumatic Air Bottle',
    photoGuide: [
      { x: 43, y: 44, title: '>200 Bar Solenoid Valve Block', desc: 'Actuates seamless gearshifts, clutch, differential, power steering & Active Aero.' },
      { x: 22, y: 62, title: 'Braided Steel Hoses & AN Ports', desc: 'Extreme-pressure lines built to resist heat and intense engine vibration.' },
      { x: 82, y: 60, title: 'Carbon Pneumatic Air Bottle', desc: 'Pressurized nitrogen closes V6 engine valves at 15,000 RPM without metal springs!' }
    ],
    tagline: '200+ bar hydraulic muscles driving gears, clutch & Active Aero + pneumatic nitrogen bottle for V6 valves.',
    specs: [{ label: 'Hyd. Pressure', value: '200–250 Bar' }, { label: 'V6 Valves', value: 'Pneumatic Air' }, { label: 'Actuates', value: 'Gear / Clutch / Aero' }],
    how: 'The true muscular system of an F1 car. High-pressure hydraulic fluid powers virtually every rapid mechanical actuation in milliseconds, while a carbon-wrapped nitrogen bottle acts as pneumatic "air springs" for the V6 valves (steel coil springs would shatter at 15,000 RPM).',
    steps: [
      'Operates the 8-speed gearbox, clutch, differential lock, power steering, and 2026 Active Aero flaps.',
      'Even a tiny hydraulic leak usually results in instant loss of steering and gears (immediate DNF).',
      'The pneumatic air bottle is topped up with high-pressure nitrogen gas in the garage before each run.'
    ],
    teamDiff: 'Valve manifolds and braided line routing are 100% custom-engineered by each team to nestle tightly around the engine and gearbox.',
    related: ['gearbox', 'steering-rack', 'power-unit'],
    anchor: [0.46, 0.30, -0.20]
  },
  // 25
  {
    id: 't-tray', num: 25, name: 'T-Tray (Bib) & Tungsten Ballast', category: 'aero', teamStatus: 'custom', internal: true,
    photo: './photos/t-tray.jpg?v=1', photoTitle: 'Carbon-Fiber F1 Floor T-Tray (Bib), Titanium Stay & Tungsten Ballast Plates',
    photoGuide: [
      { x: 25, y: 62, title: 'Carbon T-Tray (Floor Bib)', desc: 'Leading edge of the floor beneath the driver’s knees splitting air into the tunnels.' },
      { x: 30, y: 34, title: 'Titanium Bib Stay Rod', desc: 'Vertical Heim-joint rod controlling floor bib flex over aggressive kerbs.' },
      { x: 64, y: 66, title: 'CNC Tungsten Ballast Plates', desc: 'Ultra-dense weights bolted flush to lower center of gravity & hit 768 kg.' }
    ],
    tagline: 'Leading edge of the floor absorbing kerb strikes + ultra-dense tungsten weights tuning 768 kg balance.',
    specs: [{ label: 'Density', value: 'Tungsten 19.3 g/cm³' }, { label: 'Min Weight', value: '768 kg (2026)' }, { label: 'Location', value: 'Floor Leading Edge' }],
    how: 'Teams build the car underweight below the 768 kg limit, then bolt ultra-dense machined Tungsten ballast slabs into the lowest possible pockets along the T-tray to drop the center of gravity and fine-tune front-to-rear weight distribution.',
    steps: [
      'The T-tray is the first section of the underbody to strike high kerbs at corner apexes.',
      'Bib ride height is hyper-sensitive — a 1 mm change shifts aerodynamic balance dramatically.',
      'FIA strictly forbids any adjustment to T-tray height once cars enter Parc Fermé.'
    ],
    teamDiff: 'T-tray aero shaping and tungsten ballast placement are tailored uniquely by each team for every circuit on the calendar.',
    related: ['floor', 'plank', 'monocoque'],
    anchor: [-0.94, 0.06, 0]
  },
  // 26
  {
    id: 'floor', num: 26, name: 'Floor & Underbody (2026)', category: 'aero', teamStatus: 'custom',
    photo: './photos/floor.jpg?v=3', photoTitle: 'Woven Carbon-Fiber F1 Underfloor Channels & Edge Strakes',
    photoGuide: [
      { x: 36, y: 62, title: 'Underbody Airflow Channels', desc: 'Accelerates airflow beneath the chassis to create low-pressure suction.' },
      { x: 54, y: 56, title: 'Inlet Floor Strakes', desc: 'Organizes turbulent air so downforce remains stable through corners.' },
      { x: 76, y: 52, title: 'Edge Wing Slots', desc: 'Generates sealing vortices that stop ambient outside air leaking underneath.' }
    ],
    tagline: 'The car’s primary downforce generator — creating immense grip with minimal aerodynamic drag.',
    specs: [{ label: 'Downforce', value: 'Primary (~50%+)' }, { label: '2026 Spec', value: 'Flat + Diffuser' }, { label: 'Drag Penalty', value: 'Ultra Low' }],
    how: 'Fast airflow squeezed beneath the car creates a low-pressure suction zone pinning the chassis onto the track with far less drag penalty than big upper wings.',
    steps: [
      'Forward floor fences sweep dirty front-tyre wake cleanly away from the underbody.',
      'The 2026 regulations flatten the central floor section to curb porpoising and widen setup windows.',
      'Works seamlessly with the rear diffuser as a single continuous suction system.'
    ],
    teamDiff: '100% the most closely guarded aerodynamic secret of every team — floor edges and fences receive constant upgrades all year.',
    related: ['t-tray', 'plank', 'diffuser'],
    anchor: [0.35, 0.08, 0.72]
  },
  // 27
  {
    id: 'plank', num: 27, name: 'Plank & Titanium Skid Blocks', category: 'aero', teamStatus: 'standard', internal: true,
    photo: './photos/plank.jpg?v=4', photoTitle: 'Real F1 Underbody Reference Plank, FIA Wear Holes & Titanium Skids',
    photoGuide: [
      { x: 29, y: 52, title: 'Composite Reference Plank', desc: '10 mm thick Jabroc/Permaglass board; exceeding 1 mm wear = instant DSQ!' },
      { x: 47, y: 46, title: 'FIA Thickness Check Holes', desc: 'Official measurement points inspected by FIA scrutineers after every race.' },
      { x: 69, y: 46, title: 'Titanium Skid Blocks (Sparks!)', desc: 'Flush titanium pads scraping the asphalt — the source of F1’s iconic sparks!' }
    ],
    tagline: 'Mandatory 10 mm reference plank enforcing minimum ride height + titanium skids that throw F1 sparks!',
    specs: [{ label: 'Start Thickness', value: '10.0 mm' }, { label: 'Max Wear', value: '1.0 mm (DSQ!)' }, { label: 'Skid Blocks', value: 'Titanium (Sparks)' }],
    how: 'The FIA mandates a 10 mm composite plank along the centerline beneath the floor to stop teams running cars dangerously low. If bottoming wears more than 1.0 mm off at post-race inspection, the car is disqualified immediately.',
    steps: [
      'Running closer to the ground boosts downforce — but increases risky plank wear over bumps.',
      'Flush titanium skid blocks protect the composite plank and shower golden sparks down fast straights.',
      'Multiple podium finishes in modern F1 have been stripped (DSQ) over fractional-millimeter plank wear.'
    ],
    teamDiff: 'Plank dimensions and the 9.0 mm minimum post-race thickness rule are 100% identical FIA law for all teams.',
    related: ['floor', 't-tray', 'diffuser'],
    anchor: [0.28, 0.03, 0]
  },
  // 28
  {
    id: 'ecu', num: 28, name: 'Standard FIA ECU & 300+ Sensors', category: 'elec', teamStatus: 'standard', internal: true,
    photo: './photos/ecu.jpg?v=4', photoTitle: 'Cutaway Motorsport Billet Electronic Control Unit, Copper Bus & Sealed Plug',
    photoGuide: [
      { x: 42, y: 26, title: 'Circuit Board & Copper Busbars', desc: 'FIA standard electronic brain processing >300 live sensor channels simultaneously.' },
      { x: 19, y: 34, title: 'CNC Billet Aluminum Housing', desc: 'Shields processors against extreme vibration, heat, and electromagnetic noise.' },
      { x: 29, y: 78, title: 'Sealed Multi-Pin Connector', desc: 'Links engine, gearbox, steering wheel, and live pit-wall radio telemetry.' }
    ],
    tagline: 'Single FIA-standard computer brain (McLaren Applied) governing engine, ERS, gearbox & 300+ sensors.',
    specs: [{ label: 'Supplier', value: 'McLaren Applied' }, { label: 'Sensors', value: '300+ Channels' }, { label: 'Race Data', value: '~1.5 TB Telemetry' }],
    how: 'Every car on the grid runs the exact same FIA-controlled Standard ECU hardware so scrutineers can verify no team secretly runs illegal driver aids like traction control or automated launch control.',
    steps: [
      'Samples tyre temperatures, brake pressures, G-forces, engine RPM, and battery charge thousands of times per second.',
      'Streams live telemetry directly to the pit wall and factory mission-control rooms.',
      'Coordinates split-second torque blending between the V6 ICE and 350 kW MGU-K electric motor.'
    ],
    teamDiff: 'ECU hardware is 100% IDENTICAL across all teams (FIA Standard), while engine mapping and energy deployment software are coded in-house.',
    related: ['adr-loom', 'steering', 'pitot'],
    anchor: [-0.05, 0.22, -0.26]
  },
  // 29
  {
    id: 'adr-loom', num: 29, name: 'FIA Black Box (ADR) & Wiring Loom', category: 'elec', teamStatus: 'standard', internal: true,
    photo: './photos/adr-loom.jpg?v=1', photoTitle: 'Armored FIA Accident Data Recorder (Black Box) & DR-25 Aerospace Wiring Loom',
    photoGuide: [
      { x: 33, y: 35, title: 'FIA Accident Data Recorder (ADR)', desc: 'Impact-proof orange "Black Box" logging high-G crash data for FIA safety research.' },
      { x: 49, y: 52, title: 'Mil-Spec Deutsch Connector', desc: 'Waterproof, vibration-proof circular aerospace plug with gold-plated pins.' },
      { x: 79, y: 68, title: 'DR-25 Wiring Loom (>1 km)', desc: 'Hand-laced ultra-light aerospace harness linking 300+ micro-sensors end-to-end.' }
    ],
    tagline: 'Impact-proof FIA "Black Box" recorder + over 1 km of hand-laced aerospace wiring linking every sensor.',
    specs: [{ label: 'Loom Length', value: '> 1.0–1.5 km' }, { label: 'Plugs', value: 'Mil-Spec Deutsch' }, { label: 'Black Box', value: 'FIA Standard ADR' }],
    how: 'Just like an airliner black box, the FIA Accident Data Recorder captures ultra-high-frequency deceleration (>60G!) and driver-input telemetry during crashes — connected through a featherweight DR-25 motorsport wiring loom.',
    steps: [
      'Uses over 100 quick-disconnect junctions so engines or noses can be swapped cleanly in minutes.',
      'Real crash data recorded by the ADR directly inspired the Halo and modern chassis safety rules.',
      'Despite exceeding 1 km of copper/silver-alloy wire, the entire loom weighs less than ~2 kg!'
    ],
    teamDiff: 'The armored ADR Black Box is 100% FIA standard, while each team hand-builds its custom wiring harness to fit its exact chassis packaging.',
    related: ['ecu', 'fire-safety', 'steering'],
    anchor: [-0.22, 0.21, 0.22]
  },
  // 30
  {
    id: 'ers', num: 30, name: 'ERS & Overtake Mode (350 kW)', category: 'power', teamStatus: 'shared', internal: true,
    photo: './photos/ers.jpg?v=3', photoTitle: '2026 F1 ERS: Carbon-Kevlar Battery, Inverter & 350 kW MGU-K',
    photoGuide: [
      { x: 18, y: 56, title: 'Gold-Foil Li-Ion Battery (ES)', desc: 'Carbon-Kevlar Energy Store wrapped in reflective Kapton gold heat shielding.' },
      { x: 50, y: 50, title: 'Inverter & HV Orange Cables', desc: 'Manages high-voltage electrical flow between battery and motor every millisecond.' },
      { x: 76, y: 54, title: '350 kW MGU-K Electric Motor', desc: 'Harvests braking energy and unleashes ~470 HP Overtake Mode replacing DRS!' }
    ],
    tagline: '2026 hybrid electric system replacing DRS — MGU-K output triples to 350 kW (~470 HP)!',
    specs: [{ label: '2026 MGU-K', value: '350 kW (~470 HP)' }, { label: 'Replaces DRS', value: 'Overtake Mode' }, { label: 'Storage', value: 'Li-Ion ES' }],
    how: 'For 2026, the MGU-H is dropped and MGU-K electrical power jumps to nearly 50% of total car output. Within 1 second of a rival, drivers trigger Overtake Mode for sustained 350 kW electrical boost up to 337 km/h!',
    steps: [
      'Recovers kinetic braking energy to recharge the lithium-ion battery pack beneath the fuel cell.',
      'The lead car’s electrical deployment tapers off above 290 km/h, while the chasing car keeps full 350 kW.',
      'Serves as the primary tactical overtaking weapon replacing the old DRS rear flap.'
    ],
    teamDiff: 'Built by 2026 Power Unit manufacturers (Red Bull Ford Powertrains for the RB22) and supplied identically to their customer teams.',
    related: ['power-unit', 'brakes', 'fire-safety'],
    anchor: [0.36, 0.24, 0]
  },
  // 31
  {
    id: 'power-unit', num: 31, name: '1.6L V6 ICE Power Unit', category: 'power', teamStatus: 'shared', internal: true,
    photo: './photos/power-unit.jpg?v=3', photoTitle: '2026 F1 1.6L V6 Turbo Hybrid Power Unit & Carbon Plenum',
    photoGuide: [
      { x: 45, y: 18, title: 'Carbon Air Intake Plenum', desc: 'Pressurized carbon airbox feeding all six cylinders evenly from the roof duct.' },
      { x: 36, y: 52, title: '1.6L 90° V6 Aluminum Block', desc: 'Billet-machined stressed-member V6 revving to 15,000 RPM on sustainable fuel.' },
      { x: 68, y: 64, title: 'Inconel Exhaust & Turbo', desc: 'Thin-wall heat-resistant headers driving the high-speed turbocharger.' }
    ],
    tagline: '1.6-litre V6 internal combustion engine (Red Bull Ford Powertrains) running 100% sustainable fuel.',
    specs: [{ label: 'Engine', value: '1.6L V6 (90°)' }, { label: 'Fuel', value: '100% Sustainable' }, { label: 'Power Split', value: '50% ICE / 50% EV' }],
    how: 'Compressed air from the turbocharger mixes with 100% sustainable synthetic fuel inside six high-efficiency cylinders, working in a 50/50 power partnership with the 350 kW MGU-K.',
    steps: [
      'Acts as a structural "stressed member" bolting directly between the monocoque and carbon gearbox.',
      'Removal of the MGU-H in 2026 simplifies architecture and sharpens the V6 exhaust note.',
      'Achieves >50% thermal efficiency — the most efficient petrol engine ever engineered.'
    ],
    teamDiff: 'Built only by works PU manufacturers (Red Bull Ford, Mercedes, Ferrari, Honda, Audi); customer teams receive identical hardware specs.',
    related: ['turbo', 'ers', 'oil-tank'],
    anchor: [0.76, 0.34, 0]
  },
  // 32
  {
    id: 'turbo', num: 32, name: 'Split Turbocharger & Inconel Exhaust', category: 'power', teamStatus: 'shared', internal: true,
    photo: './photos/turbo.jpg?v=4', photoTitle: 'Macro F1 TIG-Welded Inconel Headers & Split Turbocharger Assembly',
    photoGuide: [
      { x: 45, y: 25, title: 'TIG-Welded Inconel Headers', desc: 'Nickel-chromium superalloy pipes withstanding >1,000 °C exhaust gas.' },
      { x: 48, y: 71, title: 'Hot-Side Turbine Housing', desc: 'Spun by exhaust gases up to 125,000 RPM to drive the intake compressor.' },
      { x: 70, y: 68, title: 'Cold-Side Aluminum Compressor', desc: 'Forces dense, pressurized fresh air into the 1.6L V6 cylinders.' }
    ],
    tagline: '125,000 RPM split turbocharger & 0.8 mm Inconel exhaust headers running without MGU-H in 2026.',
    specs: [{ label: 'Shaft Speed', value: '125,000 RPM' }, { label: 'Exhaust Alloy', value: 'Inconel (0.8 mm)' }, { label: '2026 Spec', value: 'No MGU-H' }],
    how: 'Seething exhaust gas spins the hot rear turbine wheel up to 125,000 RPM, driving a long shaft connected to the cold-side compressor that packs dense pressurized air into the compact 1.6L engine.',
    steps: [
      'Inconel exhaust walls are under 1 mm thick yet glow red-hot above 1,000 °C without melting.',
      'Splitting hot turbine and cold compressor reduces intake air heat soak for extra horsepower.',
      'Without MGU-H in 2026, engineers use rapid MGU-K torque fill to eliminate turbo lag out of corners.'
    ],
    teamDiff: 'Integrated into each manufacturer’s Power Unit architecture — turbo layout and exhaust geometry vary across PU suppliers.',
    related: ['power-unit', 'radiators', 'ris'],
    anchor: [1.14, 0.41, 0]
  },
  // 33
  {
    id: 'gearbox', num: 33, name: '8-Speed Seamless Gearbox', category: 'mech', teamStatus: 'shared',
    photo: './photos/gearbox.jpg?v=3', photoTitle: 'F1 8-Speed Seamless-Shift Gearbox Cutaway Assembly',
    photoGuide: [
      { x: 7,  y: 76, title: 'Multi-Plate Carbon Clutch', desc: 'Ultra-compact carbon clutch coupling torque from the V6 crankshaft.' },
      { x: 36, y: 52, title: '8 Seamless Gear Ratios', desc: 'Engages the next gear in <0.001 seconds with zero interruption in acceleration.' },
      { x: 88, y: 36, title: 'Electro-Hydraulic Differential', desc: 'Modulates torque split between left and right rear wheels corner by corner.' }
    ],
    tagline: '8-speed seamless-shift cassette inside a slim carbon carrier that also anchors the rear suspension.',
    specs: [{ label: 'Ratios', value: '8 Fwd + 1 Rev' }, { label: 'Shift Time', value: '< 0.001 sec' }, { label: 'Casing', value: 'Carbon Carrier' }],
    how: 'The next gear engages the exact microsecond the previous gear releases so acceleration never drops between shifts. Its ultra-narrow carbon outer casing leaves maximum channel width for the rear diffuser.',
    steps: [
      'Drivers execute over 3,000 seamless shifts during a single Grand Prix.',
      'Rear suspension wishbones and inboard dampers bolt directly onto the carbon casing.',
      'Electro-hydraulic differential locking is tuned by the driver via steering-wheel rotaries.'
    ],
    teamDiff: 'Oracle Red Bull Racing manufactures its own gearbox in Milton Keynes (and supplies it to sister team Racing Bulls).',
    related: ['rear-susp', 'hydraulics', 'power-unit'],
    anchor: [1.38, 0.30, 0]
  },
  // 34
  {
    id: 'rear-susp', num: 34, name: 'Rear Suspension & Titanium Driveshafts', category: 'mech', teamStatus: 'shared',
    photo: './photos/rear-susp.jpg?v=1', photoTitle: 'F1 Carbon Rear Double Wishbones, Titanium Driveshaft & Inboard Damper Rocker',
    photoGuide: [
      { x: 46, y: 36, title: 'Carbon Wishbones & Pull-Rod', desc: 'Aerofoil-shaped rear suspension arms maintaining mechanical rear grip.' },
      { x: 40, y: 52, title: 'Titanium Driveshaft & CV Boots', desc: 'Delivers >1,000 HP from the gearbox differential directly to the rear hubs.' },
      { x: 84, y: 52, title: 'Inboard Rocker & Torsion Damper', desc: 'Compact spring-damper pack packaged cleanly atop the carbon gearbox.' }
    ],
    tagline: 'Anti-squat carbon rear suspension & CNC titanium driveshafts delivering >1,000 HP to the rear tyres.',
    specs: [{ label: 'Driveshafts', value: 'CNC Titanium' }, { label: 'Layout', value: 'Push / Pull-Rod' }, { label: 'Mount', value: 'Gearbox Carrier' }],
    how: 'Bolted straight to the carbon gearbox casing. Machined titanium driveshafts with tripod CV joints transmit brutal combined V6 + 350 kW MGU-K torque to the rear wheels without torsional flex.',
    steps: [
      'Anti-squat wishbone angles keep the rear diffuser height rock-steady under full-throttle launches.',
      'Carbon aerodynamic shrouds wrap the driveshafts to prevent flow disturbance over the diffuser.',
      'Inboard rockers and torsion dampers pack tightly above the gearbox to keep the lower rear slim.'
    ],
    teamDiff: 'Works teams like Red Bull, Ferrari, and Mercedes engineer bespoke rear geometry; customer teams often purchase gearbox + rear suspension together.',
    related: ['gearbox', 'front-susp', 'tyres'],
    anchor: [1.56, 0.32, 0.56]
  },
  // 35
  {
    id: 'diffuser', num: 35, name: 'Active Rear Wing & Diffuser (2026)', category: 'aero', teamStatus: 'custom',
    photo: './photos/diffuser.jpg?v=5', photoTitle: 'Oracle Red Bull Racing RB22 Active Rear Wing (ORACLE / Mobil 1)',
    photoGuide: [
      { x: 43, y: 19, title: 'Active Aero Flap Actuator', desc: 'Flattens upper elements on straights (X-Mode) and closes for corners (Z-Mode).' },
      { x: 36, y: 23, title: 'ORACLE Rear Wing Main Plane', desc: 'Generates crucial rear stability to keep the tail planted in fast sweepers.' },
      { x: 62, y: 32, title: 'Mobil 1 Endplate & Diffuser', desc: 'Controls wingtip vortices while the lower diffuser expands underfloor airflow.' }
    ],
    tagline: 'DRS is gone — replaced by 2026 Active Aero (Z-Mode corners / X-Mode straights) + rear diffuser.',
    specs: [{ label: '2026 Aero', value: 'X-Mode / Z-Mode' }, { label: 'Old DRS', value: 'Replaced' }, { label: 'Role', value: 'Stability + Suction' }],
    how: 'Every driver can activate low-drag X-Mode on designated straights — flattening both rear and front wing flaps simultaneously to slice drag and conserve battery energy — before snapping back to high-downforce Z-Mode for braking.',
    steps: [
      'Z-Mode (Corner): Steep rear wing elements lock down rear grip through fast corners.',
      'X-Mode (Straight): Flattened flaps dramatically reduce drag down long straights.',
      'The sculpted lower diffuser accelerates and expands floor airflow to supercharge underbody suction.'
    ],
    teamDiff: '100% unique per team — each constructor brings multiple circuit-specific rear wings (ultra-skinny Monza spec vs high-downforce Monaco spec).',
    related: ['floor', 'ris', 'front-wing'],
    anchor: [2.25, 0.88, 0]
  },
  // 36
  {
    id: 'ris', num: 36, name: 'Rear Impact Structure & Rain/ERS Light', category: 'chassis', teamStatus: 'standard',
    photo: './photos/ris.jpg?v=5', photoTitle: 'Oracle Red Bull Racing Carbon Rear Impact Crash Cone & Rain/ERS LED',
    photoGuide: [
      { x: 57, y: 55, title: 'Carbon Rear Impact Cone (RIS)', desc: 'Crushable carbon beam behind the gearbox absorbing rear-end collisions.' },
      { x: 70, y: 57, title: 'Rain & ERS Harvest LED Array', desc: 'Flashes bright red in wet weather, pit lane, or while ERS is harvesting!' },
      { x: 47, y: 29, title: 'Central Exhaust Tailpipe', desc: 'Single central exhaust exit positioned directly above the crash structure.' }
    ],
    tagline: 'Crushable carbon rear crash cone housing the flashing red rain & ERS energy-harvesting warning LED.',
    specs: [{ label: 'Role', value: 'Rear Crash + LED' }, { label: 'Red Flash', value: 'Rain / ERS Harvest' }, { label: 'Standard', value: 'FIA Impact Test' }],
    how: 'Mounted cleanly behind the carbon gearbox carrier. Beyond absorbing violent rear-end impacts, its tail houses a high-intensity FIA red LED matrix alerting following drivers to visibility hazards or sudden speed drops.',
    steps: [
      'Flashes continuously whenever Intermediate or Wet tyres are fitted to pierce thick rain spray.',
      'In dry races, flashing red warns drivers behind that ERS is harvesting ("clipping") — the car may decelerate slightly!',
      'Must pass rigorous FIA dynamic rear-impact crash tests to shield the gearbox and fuel cell.'
    ],
    teamDiff: 'The LED matrix and impact test standard are FIA-mandated; each team sculpts the carbon crash cone as slenderly as possible to aid diffuser airflow.',
    related: ['gearbox', 'diffuser', 'ers'],
    anchor: [2.15, 0.29, 0]
  }
];
