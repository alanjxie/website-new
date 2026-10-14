/* Fill content, links and attachments here without changing the detail layout.
   body supports strings or blocks: { type: 'text'|'image'|'video'|'code', text, url, alt }.
   links: [{ label, url }]; attachments: [{ title, type, url }] (three slots). */
window.PortfolioData = {
  projects: [
    {
      id: 'sdr', title: 'SDR Signal Analysis and Demodulation', category: 'Signal processing',
      summary: '',
      body: ['In this project I implemented an FM demodulation chain. Using the Blog V4 RTL-SDR and its standard library, I received IQ samples from the air through sampling. I wrote a BP filter block with windowing inside to account for real world sampling schemes. I used other libraries such as numpy, scipy, matplotlib, and sounddevice to mathematically compute and visually showcase results.'],
      links: [{ label: 'GitHub', url: 'https://github.com/alanjxie/RTL-SDR-FM-Demodulator' }],
      showAttachments: false,
      attachments: [],
    },
    { id: 'rf', title: 'E2E RF Frontend System', category: 'RF Systems', summary: '', body: ["For this project my ambitious goal was to make a transmitter PCB. I decided on using an ESP32 (for DAC capabilities and price), some XOR ICs, a clock IC, and self-made analog RC filters to simulate IQ samples paired with LO carrier waves in the air. I created my own protocol using 2 bit symbols, 3 symbols per letter sent. The software itself includes a clock to regulate symbol sending and pseudo-state machine to ensure timing correctness. Currently, I plan on designing and fabricating this PCB, then using GNU radio and an SDR to filter/decipher out results."], links: [{ label: 'GitHub', url: 'https://github.com/alanjxie/RF-Front-End' }], showAttachments: false, attachments: [] },
  ],
  experiences: [
    {
      id: 'gtri', organization: 'GTRI-ICL', role: 'Electrical Engineering Intern',
      description: 'Focusing on 5G and wireless communication.',
      summary: '', body: ["At GTRI my work primarily focuses on building 5G networks and additions that allow for data acquisition. I've worked on adding IMS, allowing for VoNR, an xApp for user control, and brought up a full RU-DU-CU stack gNB that broadcasts real samples in the air. Through the internship I've learned software like linux, kubernetes, docker, and I'm continuing to discover more about the intracacies of 5G, particularly uplink/downlink messages and troubleshooting COTS UE connectivity."], links: [], showLinks: false, showAttachments: false, attachments: [],
    },
  ],
};
