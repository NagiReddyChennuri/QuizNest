export interface SampleNoteItem {
  id: string;
  label: string;
  subject: string;
  content: string;
}

export const SAMPLE_NOTES: SampleNoteItem[] = [
  {
    id: 'photosynthesis',
    label: 'Photosynthesis',
    subject: 'Biology',
    content: `Photosynthesis: How Plants Capture Solar Energy

Photosynthesis is the biochemical process by which plants, algae, and certain bacteria convert light energy into chemical energy stored as glucose. The overall balanced equation is:
6 CO2 + 6 H2O + Light Energy -> C6H12O6 (glucose) + 6 O2.

1. Location and Pigments
In eukaryotic plants, photosynthesis occurs inside specialized organelles called chloroplasts. Within chloroplasts are stacked disc-shaped membranes called thylakoids (arranged in stacks called grana) surrounded by a fluid-filled space called the stroma. Chlorophyll a and chlorophyll b are the primary green pigments embedded in thylakoid membranes. They absorb red and blue-violet wavelengths strongly while reflecting green light, which gives leaves their characteristic green color.

2. Light-Dependent Reactions (Thylakoid Membrane)
Light-dependent reactions require direct sunlight and water. Photons excite electrons in Photosystem II (P680) and Photosystem I (P700). To replace lost electrons in Photosystem II, water molecules undergo photolysis (splitting of water), releasing oxygen gas (O2) as a byproduct and hydrogen ions (protons). As electrons travel down the electron transport chain, protons are pumped into the thylakoid lumen, creating an electrochemical gradient. ATP synthase uses this proton gradient to phosphorylate ADP into ATP, while NADP+ accepts high-energy electrons and a proton to become NADPH.

3. Calvin Cycle / Light-Independent Reactions (Stroma)
The Calvin cycle takes place in the stroma and does not require light directly, though it depends on ATP and NADPH produced by the light reactions. In carbon fixation, the enzyme RuBisCO attaches carbon dioxide (CO2) to a 5-carbon sugar called ribulose bisphosphate (RuBP), forming unstable 6-carbon molecules that split into 3-phosphoglycerate (3-PGA). During reduction, ATP and NADPH convert 3-PGA into glyceraldehyde-3-phosphate (G3P), a 3-carbon sugar used to build glucose. Finally, remaining G3P molecules use ATP to regenerate RuBP so the cycle can continue.

4. Limiting Factors
The rate of photosynthesis depends on light intensity, carbon dioxide concentration, temperature (because enzymes like RuBisCO denature at extreme heat), and water availability. When stomata close during drought to conserve water, CO2 intake slows and photosynthesis drops.`,
  },
  {
    id: 'gyroscope',
    label: 'Gyroscope Physics',
    subject: 'Physics',
    content: `Gyroscopes and Rotational Dynamics

A gyroscope is a spinning wheel or rotor mounted inside gimbals so that its axis of rotation is free to orient in space. Because the rotor spins rapidly around its symmetry axis, it possesses significant angular momentum, giving it remarkable resistance to changes in orientation.

1. Angular Momentum and Conservation
Angular momentum (L) is a vector quantity equal to the product of the rotor's moment of inertia (I) and its angular velocity (omega): L = I * omega. According to the right-hand rule, the angular momentum vector points along the axis of spin. In the absence of an external net torque, angular momentum is conserved in both magnitude and direction. Consequently, a fast-spinning gyroscope tends to maintain its tilt in space—a property called gyroscopic rigidity or stiffness in space.

2. Gyroscopic Precession
When an external torque (tau) acts perpendicular to the spin axis—such as gravity pulling down on one end of a tilted spinning wheel supported at a pivot—the gyroscope does not simply tip over. Instead, the torque changes the direction of the angular momentum vector (tau = dL/dt). As a result, the spin axis sweeps horizontally in a circular motion around the vertical axis. This steady sideways turning is called gyroscopic precession. The precession angular velocity (Omega) is inversely proportional to the spin angular momentum: faster spin produces slower, steadier precession.

3. Nutation
When an external force is applied abruptly to a spinning gyroscope, the spin axis may briefly wobble or bob up and down in small oscillations superimposed on the steady precession. This bobbing motion is known as nutation, and friction gradually damps it out until smooth precession remains.

4. Practical Applications
Mechanical and MEMS (micro-electromechanical) gyroscopes are vital for orientation and navigation. Aircraft attitude indicators and inertial navigation systems (INS) use gyroscopes to track pitch, roll, and yaw without external signals. Spacecraft such as the Hubble Space Telescope rely on control moment gyroscopes to rotate and aim accurately without expending propellant. Smartphones use tiny vibrating MEMS gyroscopes that detect Coriolis forces to sense screen rotation, image stabilization, and motion gestures.`,
  },
];
