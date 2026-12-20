/* Fill content, links and attachments here without changing the detail layout.
   body supports strings or blocks: { type: 'text'|'image'|'video'|'code', text, url, alt }.
   images: [{ url, alt }] (three project slots); logo: { url, alt } (experience).
   links: [{ label, url }]; attachments: [{ title, type, url }] (three slots). */
window.PortfolioData = {
  projects: [
    {
      id: 'sdr', images: [{}, {}, {}], title: 'FM Radio Demodulation', category: 'Signal processing',
      summary: '',
      body: ["Tools Used: Python, RTL-SDR, Github.", "Purpose: To understand the demodulation chain of existing public radio stations.", "In this project, I utilized python and various libraries within it (numpy, scipy, matplotlib, sounddevice, RTL-SDR's library itself) to demodulate raw radio waves from the air. Firstly, I used RTL-SDR's built in function to receive IQ samples. Then, I decimated the samples down and filtered them to baseband. From there, I repeated the process of decimation to the widely used 44.1kHz for audio. I refiltered to narrow the bandwidth and cut out any excess noise. Then, I used matplotlib to graph the samples and sounddevice to actually play the audio out loud.", "Results: I was able to get perceivable audio out loud, and I verified it succeeded over 3 different station frequencies."],
      links: [{ label: 'GitHub', url: 'https://github.com/alanjxie/RTL-SDR-FM-Demodulator' }],
      showAttachments: false,
      attachments: [],
    },
    { id: 'rf', images: [{}, {}, {}], title: 'Homemade RF Transmitter', category: 'RF design', summary: '', body: ["Tools Used: LTSpice, Keysight ADS, Github, Oscilloscope, KiCad, and Spectrum Analyzer.", "Purpose: To see my own radio waves over the air, to mimic primitive over-the-air communication using minimal ICs and passive components.", "For this project, I wanted to create a transmitter that utilizes two local oscillator waves that were filtered through two generated clock IC waves. The proposed board features an ESP that uses DAC pins to write QPSK modulation logic. The data is XORed with the clock wave to represent QPSK. Then, the architecture includes a two LC-tank filter that smooths the wave. At the very end, I used a passive wilkinson divider backwards to combine the two signals.", "Current Next Steps: I'm in the process of simulating the wilkinson combiner and rerouting the board. Currently I'm using KiCad, but I think I may switch back to Altium. The ESP code is documented on my github, linked below."], links: [{ label: 'GitHub', url: 'https://github.com/alanjxie/RF-Front-End' }], showAttachments: false, attachments: [] },
  ],
  experiences: [
    {
      id: 'gtri', logo: { url: 'images/gtri-logo.png', alt: 'Georgia Tech Research Institute logo' }, organization: 'Georgia Tech Research Institute', role: "RF Intern · Fall '26",
      description: 'Focusing on 5G and wireless communication.',
      summary: '', body: [{"type": "text", "heading": "5G network development", "text": "At GTRI my work primarily focuses on building 5G networks and additions that allow for data acquisition. I've worked on adding IMS, allowing for VoNR, an xApp for user control, and brought up a full RU-DU-CU stack gNB that broadcasts real samples in the air."}, {"type": "text", "heading": "Tools & learning", "text": "Through the internship I've learned software like linux, kubernetes, docker, and I'm continuing to discover more about the intracacies of 5G, particularly uplink/downlink messages and troubleshooting COTS UE connectivity."}], links: [], showLinks: false, showAttachments: false, attachments: [],
    },
    {
      id: 'lockheed-martin', organization: 'Lockheed Martin',
      role: "Incoming RF Intern · Summer '27",
      description: 'Incoming within the RMS Division at Syracuse, NY.',
      summary: '', body: [], logo: { url: 'images/lockheed-martin-logo.svg', alt: 'Lockheed Martin logo', background: 'light' }, links: [], attachments: [],
      showLinks: false, showAttachments: false,
    },
  ],
};
