const diagrams = {
  qos: `flowchart TB
    subgraph ran["Radio access and cell telemetry"]
      direction LR
      UE["Eligible QoS user UE"]
      GNB["gNB<br/>Cell scheduling"]
      OAM["OAM / RAN NMS<br/>Periodic per-cell UL/DL PRB utilization<br/>and traffic byte counters / rates"]
      UE <-->|"Uu: selected user's bearer"| GNB
      GNB -->|"Cell-level measurements"| OAM
    end
    subgraph analytics["NWDAF analytics plane"]
      direction LR
      DCCF["DCCF<br/>Data collection coordination"]
      ADRF["ADRF<br/>Historical data"]
      MTLF["NWDAF MTLF<br/>Model training"]
      ANLF["NWDAF AnLF<br/>Cell congestion inference"]
      DCCF -->|"Collected data"| ADRF
      ADRF -->|"Historical time series"| MTLF
      MTLF -->|"Trained model"| ANLF
      DCCF -->|"Available telemetry"| ANLF
    end
    subgraph control["5G core control plane"]
      direction LR
      AMF["AMF<br/>Access and mobility"]
      SMF["SMF<br/>Session and QoS flow control"]
      PCF["PCF<br/>User-specific PCC policy"]
      UDM["UDM / UDR<br/>Subscriber and policy data"]
      NRF["NRF<br/>NF discovery"]
      NEF["NEF<br/>Capability exposure"]
      AF["Application function"]
      AMF <-->|"N11"| SMF
      PCF <-->|"N7: PCC rules"| SMF
      PCF --- UDM
      PCF --- NRF
      PCF --- NEF
      NEF <-->|"N33"| AF
    end
    subgraph userplane["User plane and data network"]
      direction LR
      UPF["UPF<br/>QoS handling for selected flows"]
      DN["Data network<br/>External services"]
      UPF <-->|"N6"| DN
    end
    GNB <-->|"N2"| AMF
    GNB <-->|"N3"| UPF
    SMF <-->|"N4"| UPF
    OAM -->|"Periodic cell PM data"| MTLF
    OAM -->|"Periodic cell PM data"| ANLF
    AMF -->|"Events"| DCCF
    SMF -->|"Events"| DCCF
    ANLF -->|"Nnwdaf: cell forecast"| PCF
    classDef radio fill:#e3efe9,stroke:#69877a,color:#172624
    classDef model fill:#fbf2da,stroke:#b79b61,color:#172624
    classDef core fill:#e9e9f1,stroke:#8b88a3,color:#172624
    classDef plane fill:#e9efdc,stroke:#899c75,color:#172624
    class UE,GNB,OAM radio
    class DCCF,ADRF,MTLF,ANLF model
    class AMF,SMF,PCF,UDM,NRF,NEF,AF core
    class UPF,DN plane`,
  testbed: `flowchart TB
    subgraph setup["Congested network testbed"]
      direction LR
      LOAD["Background traffic generator<br/>Multi-UE load"]
      CELL["gNB wireless cell<br/>Test target: PRB load above 85%"]
      OAM["OAM / RAN NMS<br/>Periodic per-cell UL/DL PRB utilization<br/>and traffic byte counters / rates"]
      LOAD -->|"Background load"| CELL
      CELL -->|"Cell-level measurements"| OAM
    end
    subgraph groups["A/B comparison: same congested cell"]
      direction LR
      UEA["UE-A: eligible QoS user<br/>Per-app assurance enabled"]
      UEB["UE-B: control user<br/>Best-effort forwarding"]
      APPA["Gaming and video workloads"]
      APPB["Matching gaming and video workloads"]
      UEA --- APPA
      UEB --- APPB
    end
    subgraph assurance["Forecasting and per-app assurance"]
      direction LR
      NWDAF["NWDAF<br/>Cell PRB congestion forecast"]
      FEATURES["Packet / DNS / SNI features<br/>where available and authorized"]
      AI["AI protocol classification<br/>Application and assurance type"]
      POLICY["PCF / SMF / UPF<br/>Policy for UE-A's selected flows"]
      FEATURES --> AI
      AI -->|"Application classification"| POLICY
      NWDAF -->|"Cell congestion forecast"| POLICY
    end
    subgraph evaluation["User-experience evaluation"]
      direction LR
      GAME["Gaming KPIs<br/>RTT, jitter, packet loss, stuttering"]
      VIDEO["Video KPIs<br/>Resolution, startup, rebuffering"]
    end
    CELL ---|"Same cell"| UEA
    CELL ---|"Same cell"| UEB
    OAM -->|"Cell-level time series"| NWDAF
    UEA -->|"Eligible traffic"| FEATURES
    POLICY -->|"Selected user flows"| UEA
    UEA -->|"Test-user measurements"| GAME
    UEA -->|"Test-user measurements"| VIDEO
    UEB -->|"Control-user measurements"| GAME
    UEB -->|"Control-user measurements"| VIDEO
    classDef radio fill:#e3efe9,stroke:#69877a,color:#172624
    classDef model fill:#fbf2da,stroke:#b79b61,color:#172624
    classDef core fill:#e9e9f1,stroke:#8b88a3,color:#172624
    classDef plane fill:#e9efdc,stroke:#899c75,color:#172624
    class LOAD,CELL,OAM radio
    class UEA,UEB,APPA,APPB plane
    class NWDAF,FEATURES,AI,POLICY core
    class GAME,VIDEO model`,
  epc: `flowchart LR
    UE["UE<br/>4G device"]
    ENB["eNodeB<br/>LTE radio access"]
    MME["MME<br/>Mobility and bearer control"]
    HSS["HSS<br/>Subscriber data"]
    SGW["Serving Gateway<br/>User-plane forwarding"]
    PGW["PDN Gateway<br/>External network gateway"]
    PCRF["PCRF<br/>Policy and charging rules"]
    DN["External data network"]
    UE <-->|"LTE radio"| ENB
    ENB <-->|"S1-MME"| MME
    ENB <-->|"S1-U"| SGW
    MME <-->|"S6a"| HSS
    MME <-->|"S11"| SGW
    SGW <-->|"S5 / S8"| PGW
    PCRF <-->|"Gx"| PGW
    PGW <-->|"SGi"| DN
    classDef radio fill:#e3efe9,stroke:#69877a,color:#172624
    classDef control fill:#e9e9f1,stroke:#8b88a3,color:#172624
    classDef plane fill:#fbf2da,stroke:#b79b61,color:#172624
    class UE,ENB radio
    class MME,HSS,PCRF control
    class SGW,PGW,DN plane`,
  uen: `flowchart LR
    UE["Enterprise UE"]
    ENB["eNodeB<br/>4G radio"]
    GNB["gNodeB<br/>5G radio"]
    subgraph UEN["UEN compact private core"]
      direction TB
      subgraph EPC["4G core functions"]
        direction LR
        MME["MME"]
        CPGW["SGW-C / PGW-C"]
        UPGW["SGW-U / PGW-U"]
        HSS["HSS"]
        PCRF["PCRF"]
        MME <-->|"S11"| CPGW
        MME <-->|"S6a"| HSS
        CPGW <-->|"Sx"| UPGW
        PCRF --- CPGW
      end
      subgraph CORE5G["5G core functions"]
        direction LR
        AMF["AMF"]
        SMF["SMF"]
        UPF["UPF"]
        SUB["UDM / AUSF"]
        PCF["PCF"]
        AMF <-->|"N11"| SMF
        SMF <-->|"N4"| UPF
        AMF --- SUB
        PCF <-->|"N7"| SMF
      end
    end
    subgraph ENTERPRISE["Enterprise services"]
      SERVER["Enterprise server"]
      GCS["GCS"]
      AAA["AAA server"]
    end
    UE --- ENB
    UE --- GNB
    ENB <-->|"S1-MME"| MME
    ENB <-->|"S1-U"| UPGW
    GNB <-->|"N2"| AMF
    GNB <-->|"N3"| UPF
    UPGW <-->|"SGi"| SERVER
    UPF <-->|"N6"| SERVER
    classDef radio fill:#e3efe9,stroke:#69877a,color:#172624
    classDef core fill:#e9e9f1,stroke:#8b88a3,color:#172624
    classDef plane fill:#fbf2da,stroke:#b79b61,color:#172624
    class UE,ENB,GNB radio
    class MME,CPGW,HSS,PCRF,AMF,SMF,SUB,PCF core
    class UPGW,UPF,SERVER,GCS,AAA plane`,
  standalone5g: `flowchart LR
    UE["UE<br/>5G device"]
    GNB["gNodeB<br/>5G radio access"]
    AMF["AMF<br/>Access and mobility"]
    AUSF["AUSF<br/>Authentication"]
    UDM["UDM<br/>Subscriber data"]
    SMF["SMF<br/>Session management"]
    PCF["PCF<br/>Policy control"]
    UPF["UPF<br/>User-plane forwarding"]
    DN["Data network"]
    UE <-->|"5G radio"| GNB
    GNB <-->|"N2"| AMF
    GNB <-->|"N3"| UPF
    AMF <-->|"N12"| AUSF
    AMF <-->|"N8"| UDM
    AMF <-->|"N11"| SMF
    PCF <-->|"N7"| SMF
    SMF <-->|"N4"| UPF
    UPF <-->|"N6"| DN
    classDef radio fill:#e3efe9,stroke:#69877a,color:#172624
    classDef control fill:#e9e9f1,stroke:#8b88a3,color:#172624
    classDef plane fill:#fbf2da,stroke:#b79b61,color:#172624
    class UE,GNB radio
    class AMF,AUSF,UDM,SMF,PCF control
    class UPF,DN plane`
};

const descriptions = {
  qos: 'Predictive QoS architecture showing cell telemetry, analytics, user-specific policy and the user plane',
  testbed: 'Per-app QoS testbed architecture showing cell-level measurements, two users, policy for the selected user and experience metrics',
  epc: '4G LTE and EPC reference architecture showing the eNodeB, MME, HSS, serving and PDN gateways, PCRF and external data network',
  standalone5g: '5G standalone reference architecture showing the gNodeB, AMF, AUSF, UDM, SMF, PCF, UPF and data network',
  uen: 'Simplified UEN reference architecture showing 4G and 5G radio access, private core functions and enterprise services'
};

const containers = document.querySelectorAll('[data-architecture]');

try {
  const { default: mermaid } = await import('https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs');
  mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', flowchart: { useMaxWidth: false, nodeSpacing: 65, rankSpacing: 85 } });
  for (const container of containers) {
    const source = diagrams[container.dataset.architecture];
    const { svg } = await mermaid.render(`architecture-${container.dataset.architecture}`, source);
    container.innerHTML = svg;
    const drawing = container.querySelector('svg');
    drawing.setAttribute('role', 'img');
    drawing.setAttribute('aria-label', descriptions[container.dataset.architecture]);
    const dimensions = drawing.viewBox.baseVal;
    const zoom = container.closest('figure').querySelector('input');
    const output = container.closest('figure').querySelector('output');
    const updateZoom = () => {
      const scale = Number(zoom.value) / 100;
      drawing.style.width = `${dimensions.width * scale}px`;
      drawing.style.height = `${dimensions.height * scale}px`;
      output.value = `${zoom.value}%`;
    };
    zoom.addEventListener('input', updateZoom);
    updateZoom();
  }
} catch (error) {
  containers.forEach((container) => {
    container.textContent = 'The detailed diagram could not load. The architecture overview above remains available.';
    container.classList.add('plot-status');
  });
}