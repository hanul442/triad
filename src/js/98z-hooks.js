/* ===================== 훅 얹기 (마일스톤 1-2) =====================
   02c-hooks.js에 등록된 층을 엔진 함수에 얹는다. 맨 마지막 파일 바로 앞이라, 아직 감싸기로 남은 모듈(파일 번호가 더 작은 것)은
   모두 본체 안쪽에 있고 등록한 훅은 그 바깥에서 order 순서로 돈다. 감싸기를 훅으로 옮길 때는 바깥(파일 번호가 큰 쪽)부터 옮겨야
   예전과 순서가 같다. 여기서 뒤로는 엔진 함수를 감싸지 말 것. */
for(const k of ['rtTick','aiThink','newGame','rtFight','radioSend','logiMeet','ambSpot','casTick','evTick','fpvBoom','harm','launchFpv','jammedBy','airDown','droneTick','concealed','v3AirFrame','tacContact','fleetUnload','tacPlatoon','rtPick','v3SyncUnits','v3AnimUnits','v3UnitTag','occLabels','mmOverlay','rtShoot','hitP','support','chronRecord','shellLaunch','shellBoom','wrkBlast','damageBldg','wrkCollapse','canSupport','shellBarrage','lgTick','v3FortMesh','v3FortFrame','manualHtml','rtMove'])hookOn(k);
for(const k of ['cqbStep','cqbBang','cqbTxt'])hookOn(k);   // 묶음 L 06zm-room
for(const k of ['blastMen'])if(typeof blastMen==='function')hookOn(k);   // 06zx2-daze 폭발 충격
