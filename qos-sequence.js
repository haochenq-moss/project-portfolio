const diagram = document.getElementById('qos-sequence');
const zoom = document.getElementById('qos-zoom');
const zoomValue = document.getElementById('qos-zoom-value');
const svgNamespace = 'http://www.w3.org/2000/svg';
const actors = [
  ['UE', 'QoS user'], ['gNB', 'Wireless cell'], ['OAM', 'Cell-level PM'],
  ['UPF', 'User plane'], ['AMF', 'Access & mobility'], ['SMF', 'Session management'],
  ['PCF', 'UPCC engine'], ['DCCF / ADRF', 'Data collection'], ['NWDAF', 'MTLF / AnLF'],
  ['NEF', 'Exposure'], ['AF', 'Application function']
];
const phases = [
  { title: 'Phase 1: Analytics Subscription & Telemetry Setup', color: '#f0eafa', steps: [
    { from: 6, to: 8, lines: ['Nnwdaf_AnalyticsSubscription_Subscribe', 'Analytics ID: User Data Congestion / Cell PRB Forecast'] },
    { from: 10, to: 9, lines: ['N33: Subscribe to QoS & Congestion Notifications'] },
    { from: 9, to: 6, lines: ['N5: Npcf_PolicyAuthorization_Subscribe'] },
    { from: 8, to: 7, lines: ['Ndccf_DataManagement_Subscribe', 'Cell-level PRB KPIs, NF Load, QoS Stats'] }
  ]},
  { title: 'Phase 2: Data Collection & Time-Series ML PRB Prediction', color: '#fbf2da', steps: [
    { from: 1, to: 2, lines: ['Periodic cell-level UL / DL PRB utilization', 'UL / DL traffic byte counters / rates'] },
    { from: 2, to: 8, lines: ['Periodic SFTP: Cell-level KPI / PM files', 'Aggregated by cell, not by user'] },
    { from: 4, to: 7, lines: ['Namf_EventExposure: Mobility / Cell Context'] },
    { from: 3, to: 5, lines: ['N4: User Plane QoS & Packet Drop Stats'] },
    { from: 5, to: 7, lines: ['Nsmf_EventExposure: Session & QoS Load'] },
    { from: 7, to: 8, lines: ['Historical PRB Data (ADRF)', 'MTLF Training: LSTM / TFT / ARIMA'] },
    { note: 8, lines: ['MTLF provisions trained model to AnLF', 'AnLF predicts Cell PRB > 85% in the next time window'] }
  ]},
  { title: 'Phase 3: Proactive UPCC QoS Congestion Control (5GC & RAN)', color: '#e5f1f8', steps: [
    { from: 8, to: 6, lines: ['Nnwdaf_AnalyticsSubscription_Notify', 'Predicted Cell PRB Congestion, Time Window, Confidence'] },
    { note: 6, lines: ['UPCC policy decision for the eligible QoS user', 'Select user session / QoS flow, not the whole cell'] },
    { from: 6, to: 5, lines: ['N7: Npcf_SMPolicyControl_UpdateNotify', 'PCC rules for the QoS user session / flow'] },
    { from: 5, to: 3, lines: ['N4: PFCP Session Modification for QoS user', 'Apply applicable marking, pacing or traffic steering'] },
    { from: 3, to: 5, lines: ['N4: PFCP Session Modification Response'], response: true },
    { from: 5, to: 4, lines: ['N11: Namf_Communication_N1N2MessageTransfer'] },
    { from: 4, to: 1, lines: ['N2: NGAP PDU Session Resource Modify Request', 'Update the QoS user flow'] },
    { from: 1, to: 4, lines: ['N2: NGAP PDU Session Resource Modify Response'], response: true }
  ]},
  { title: 'Phase 4: AF Congestion Notification & Closed-Loop QoS Enforcement', color: '#fae8e8', steps: [
    { from: 6, to: 9, lines: ['N5: Notify Predicted Congestion Status'] },
    { from: 9, to: 10, lines: ['N33: Congestion Alert Notification'] },
    { from: 3, to: 1, lines: ['N3 (GTP-U): QoS user traffic', 'Pacing / marking where supported'] },
    { from: 1, to: 0, lines: ['Uu: QoS user bearer delivery', 'Prioritize the eligible user’s experience'] }
  ]}
];

function element(name, attributes = {}, text = '') {
  const node = document.createElementNS(svgNamespace, name);
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
  if (text) node.textContent = text;
  return node;
}

const width = 2280;
const actorX = (index) => 140 + index * 200;
const rowHeight = 100;
let cursor = 130;
phases.forEach((phase) => {
  phase.top = cursor;
  phase.height = 52 + phase.steps.length * rowHeight + 20;
  cursor += phase.height + 16;
});
const height = cursor + 110;
const svg = element('svg', { viewBox: `0 0 ${width} ${height}`, width, height, role: 'img', 'aria-labelledby': 'qos-diagram-title qos-diagram-description' });
svg.append(element('title', { id: 'qos-diagram-title' }, 'Predictive QoS signaling sequence'));
svg.append(element('desc', { id: 'qos-diagram-description' }, 'Twenty-one messages showing periodic cell-level measurements and QoS policy enforcement for an eligible user, followed by notification. A text summary precedes this diagram.'));
const definitions = element('defs');
const marker = element('marker', { id: 'qos-arrow', viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' });
marker.append(element('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: '#243c35' }));
definitions.append(marker);
svg.append(definitions);
svg.append(element('rect', { width, height, fill: '#ffffff' }));
phases.forEach((phase) => {
  svg.append(element('rect', { x: 25, y: phase.top, width: width - 50, height: phase.height, rx: 5, fill: phase.color }));
  svg.append(element('text', { x: 50, y: phase.top + 32, class: 'qos-phase' }, phase.title));
});
actors.forEach((actor, index) => {
  const x = actorX(index);
  svg.append(element('line', { x1: x, y1: 100, x2: x, y2: height - 90, class: 'qos-lifeline' }));
  [24, height - 78].forEach((y) => {
    svg.append(element('rect', { x: x - 86, y, width: 172, height: 58, rx: 4, class: 'qos-actor-box' }));
    svg.append(element('text', { x, y: y + 24, class: 'qos-actor', 'text-anchor': 'middle' }, actor[0]));
    svg.append(element('text', { x, y: y + 44, class: 'qos-actor-sub', 'text-anchor': 'middle' }, actor[1]));
  });
});
let messageNumber = 0;
phases.forEach((phase) => {
  phase.steps.forEach((step, index) => {
    const y = phase.top + 52 + index * rowHeight + 69;
    if (step.note !== undefined) {
      const x = Math.min(width - 570, Math.max(50, actorX(step.note) - 260));
      svg.append(element('rect', { x, y: y - 53, width: 520, height: 68, rx: 4, class: 'qos-note-box' }));
      step.lines.forEach((line, lineIndex) => svg.append(element('text', { x: x + 260, y: y - 27 + lineIndex * 23, class: 'qos-note', 'text-anchor': 'middle' }, line)));
      return;
    }
    messageNumber += 1;
    const start = actorX(step.from);
    const end = actorX(step.to);
    const middle = (start + end) / 2;
    svg.append(element('line', { x1: start, y1: y, x2: end, y2: y, class: step.response ? 'qos-message qos-response' : 'qos-message', 'marker-end': 'url(#qos-arrow)' }));
    svg.append(element('circle', { cx: start, cy: y, r: 13, class: 'qos-number-circle' }));
    svg.append(element('text', { x: start, y: y + 5, class: 'qos-number', 'text-anchor': 'middle' }, String(messageNumber)));
    step.lines.forEach((line, lineIndex) => svg.append(element('text', { x: middle, y: y - (step.lines.length - lineIndex) * 22, class: 'qos-label', 'text-anchor': 'middle' }, line)));
  });
});
diagram.append(svg);

function updateZoom() {
  const scale = Number(zoom.value) / 100;
  svg.style.width = `${width * scale}px`;
  svg.style.height = `${height * scale}px`;
  zoomValue.value = `${zoom.value}%`;
}
zoom.addEventListener('input', updateZoom);
updateZoom();