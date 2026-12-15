const diagram = document.getElementById('relay-sequence');
const zoom = document.getElementById('relay-zoom');
const zoomValue = document.getElementById('relay-zoom-value');
const svgNamespace = 'http://www.w3.org/2000/svg';
const actors = [
  ['UE', 'TikTok / 快手 user'],
  ['DNS server', 'Media relay detection'],
  ['AI-UPF', 'Media relay & source store'],
  ['Origin CDN', 'TikTok / 快手']
];
const phases = [
  { title: 'Phase 1: DNS Query & Media Relay User Detection', color: '#f0eafa', steps: [
    { from: 0, to: 1, lines: ['UDP/53: DNS query', 'e.g., v16.tiktokcdn.com / txmov2.a.kwimgs.com'] },
    { note: 1, lines: ['Detect media relay user', 'Subscriber policy / domain match'] },
    { from: 1, to: 0, lines: ['DNS response: Return AI-UPF IP address'], response: true }
  ]},
  { title: 'Phase 2: Recorded Video (VOD) · TCP + HTTP/HTTPS (MP4 / HLS / DASH)', color: '#e5f1f8', steps: [
    { from: 0, to: 2, lines: ['TCP SYN'] },
    { from: 2, to: 0, lines: ['TCP SYN-ACK'], response: true },
    { from: 0, to: 2, lines: ['TCP ACK: 3-way handshake complete'] },
    { note: 1, lines: ['TLS handshake if HTTPS / SNI proxy'] },
    { from: 0, to: 2, lines: ['HTTP GET /video_1080p.mp4 (or .m3u8 / .mpd)', 'Host header'] },
    { note: 2, lines: ['Look up video tag & origin source in local store', 'Tag → source URL / cache'] },
    { group: 'start', label: 'alt · Cache miss: pull video resource from origin CDN' },
    { from: 2, to: 3, lines: ['TCP SYN'] },
    { from: 3, to: 2, lines: ['TCP SYN-ACK'], response: true },
    { from: 2, to: 3, lines: ['TCP ACK: 3-way handshake complete'] },
    { from: 2, to: 3, lines: ['HTTP GET /video_1080p.mp4', 'Pull video resource'] },
    { from: 3, to: 2, lines: ['HTTP 200 OK: Video chunks (MP4 / TS / fMP4)'], response: true },
    { note: 2, lines: ['Store video tag, origin source metadata', '& cached video segments in AI-UPF'] },
    { group: 'else', label: 'else · Cache hit: serve directly from AI-UPF' },
    { note: 2, lines: ['Retrieve video & tag metadata', 'from local AI-UPF store'] },
    { group: 'end' },
    { from: 2, to: 0, lines: ['HTTP 200 OK: Push paced / optimized video chunks'], response: true }
  ]},
  { title: 'Phase 3: Live Streaming · HTTP-FLV / RTMP (TCP) or WebRTC / QUIC (UDP)', color: '#fbf2da', steps: [
    { group: 'start', label: 'alt · Option A: TCP-based live (HTTP-FLV / RTMP)' },
    { from: 0, to: 2, lines: ['TCP SYN → SYN-ACK → ACK', '3-way handshake'] },
    { from: 0, to: 2, lines: ['HTTP GET /live/room_id.flv', 'or RTMP Connect / Play'] },
    { group: 'else', label: 'else · Option B: UDP-based low-latency live (WebRTC / QUIC / HTTP3)' },
    { from: 0, to: 2, lines: ['UDP: QUIC handshake', 'or ICE + DTLS + SDP offer / answer'] },
    { from: 0, to: 2, lines: ['Request live stream: Room ID / stream key'] },
    { group: 'end' },
    { note: 2, lines: ['Look up / register live video tag', '& origin source stream in AI-UPF store'] },
    { from: 2, to: 3, lines: ['Establish live pull session', 'TCP: HTTP-FLV / RTMP or UDP: SRT / QUIC'] },
    { from: 3, to: 2, lines: ['Continuous live media stream', 'Real-time audio / video GOPs'], response: true },
    { note: 2, lines: ['Update live video tag & source state', 'Buffer latest GOP & apply AI bitrate / pacing control'] },
    { group: 'start', label: 'loop · Real-time live frame relay' },
    { from: 2, to: 0, lines: ['Push live frames', 'HTTP-FLV chunks / RTMP packets / WebRTC RTP'], response: true },
    { group: 'end' }
  ]}
];

function element(name, attributes = {}, text = '') {
  const node = document.createElementNS(svgNamespace, name);
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
  if (text) node.textContent = text;
  return node;
}

const width = 1680;
const actorX = (index) => 180 + index * 440;
const rowHeight = 95;
let cursor = 130;
phases.forEach((phase) => {
  phase.top = cursor;
  phase.height = 55 + phase.steps.length * rowHeight + 20;
  cursor += phase.height + 16;
});
const height = cursor + 110;
const svg = element('svg', { viewBox: `0 0 ${width} ${height}`, width, height, role: 'img', 'aria-labelledby': 'relay-title relay-description' });
svg.append(element('title', { id: 'relay-title' }, 'Media relay sequence'));
svg.append(element('desc', { id: 'relay-description' }, 'Nineteen messages across DNS routing, video on demand, and live streaming. Alternative cache and live protocol paths are marked in frames.'));
const definitions = element('defs');
const marker = element('marker', { id: 'relay-arrow', viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' });
marker.append(element('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: '#243c35' }));
definitions.append(marker);
svg.append(definitions);
svg.append(element('rect', { width, height, fill: '#fff' }));
phases.forEach((phase) => {
  svg.append(element('rect', { x: 25, y: phase.top, width: width - 50, height: phase.height, rx: 5, fill: phase.color }));
  svg.append(element('text', { x: 50, y: phase.top + 32, class: 'qos-phase' }, phase.title));
});
actors.forEach((actor, index) => {
  const x = actorX(index);
  svg.append(element('line', { x1: x, y1: 100, x2: x, y2: height - 90, class: 'qos-lifeline' }));
  [24, height - 78].forEach((y) => {
    svg.append(element('rect', { x: x - 115, y, width: 230, height: 58, rx: 4, class: 'qos-actor-box' }));
    svg.append(element('text', { x, y: y + 24, class: 'qos-actor', 'text-anchor': 'middle' }, actor[0]));
    svg.append(element('text', { x, y: y + 44, class: 'qos-actor-sub', 'text-anchor': 'middle' }, actor[1]));
  });
});
let messageNumber = 0;
phases.forEach((phase) => {
  let groupTop = null;
  phase.steps.forEach((step, index) => {
    const y = phase.top + 55 + index * rowHeight + 65;
    if (step.group) {
      if (step.group === 'start') groupTop = y - 55;
      if (step.group === 'end') {
        svg.append(element('rect', { x: 55, y: groupTop, width: width - 110, height: y - 55 - groupTop, class: 'relay-group-frame' }));
        groupTop = null;
      } else {
        if (step.group === 'else') svg.append(element('line', { x1: 55, y1: y - 55, x2: width - 55, y2: y - 55, class: 'relay-group-divider' }));
        svg.append(element('text', { x: 75, y: y - 22, class: 'relay-group-label' }, step.label));
      }
      return;
    }
    if (step.note !== undefined) {
      const x = Math.min(width - 570, Math.max(50, actorX(step.note) - 260));
      svg.append(element('rect', { x, y: y - 52, width: 520, height: 68, rx: 4, class: 'qos-note-box' }));
      step.lines.forEach((line, lineIndex) => svg.append(element('text', { x: x + 260, y: y - 27 + lineIndex * 23, class: 'qos-note', 'text-anchor': 'middle' }, line)));
      return;
    }
    messageNumber += 1;
    const start = actorX(step.from);
    const end = actorX(step.to);
    const middle = (start + end) / 2;
    svg.append(element('line', { x1: start, y1: y, x2: end, y2: y, class: step.response ? 'qos-message qos-response' : 'qos-message', 'marker-end': 'url(#relay-arrow)' }));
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