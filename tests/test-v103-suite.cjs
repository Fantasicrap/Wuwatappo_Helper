const fs=require('fs'),cp=require('child_process'),path=require('path');
const {target,v104,v105,v107}=require('./fixtures/upstream-fixtures.cjs');
const root=path.resolve(__dirname,'..'),tests=[
 'tests/test-v103-preview.cjs','tests/test-v103-bindings.cjs','tests/test-long-run.cjs','tests/test-session-lifetime.cjs','tests/test-network-recovery.cjs','tests/test-synthesis-reminder.cjs','tests/test-synthesis-batch.cjs',
 'tests/test-v103-counter.cjs','tests/test-v103-room-history.cjs','tests/test-auto-emotes.cjs','tests/test-accessory-thrust.cjs','tests/test-happy-ending.cjs','tests/test-oath-core.cjs','tests/test-local-wardrobe.cjs',
 'tests/test-v103-mouse-feed.cjs','tests/test-monitor-preference.cjs','tests/test-controller-core.cjs',
 'tests/test-inventory-share.cjs','tests/test-share-account.cjs','tests/test-inventory-official-names.cjs','tests/test-input-recorder.cjs',
 'tests/test-room-visibility.cjs',v104?'tests/test-v104-room-visibility.cjs':'tests/test-room-reconnect-visibility.cjs','tests/test-room-memory.cjs','tests/test-room-positions.cjs','tests/test-room-history.cjs','tests/test-payload-delta.cjs','tests/test-v1056-features.cjs'
];
if(v107&&Number(target.split('.')[3])>=2)tests.push('tests/test-hang-device.cjs');
if(v104)tests.push('tests/test-v104-protocol-races.cjs','tests/test-helper-update-ui.cjs');
if(process.argv.includes('--ui'))tests.push('tests/test-v103-settings-ui.cjs','tests/test-monitor-settings-ui.cjs','tests/test-idle-input-ui.cjs','tests/test-room-render-cycle.cjs','tests/test-startup-notice.cjs','tests/test-auto-emotes-ui.cjs','tests/test-pet-fun-ui.cjs','tests/test-halo-occlusion-ui.cjs','tests/test-pet-fun-scaling-ui.cjs','tests/test-local-wardrobe-ui.cjs','tests/test-synthesis-reminder-ui.cjs');
if(v104&&process.argv.includes('--ui'))tests.push('tests/test-denia-theme-ui.cjs');
if(process.argv.includes('--ui'))tests.push('tests/test-controller-idle-dom.cjs','tests/test-save-resources.cjs','tests/test-synthesis-batch-ui.cjs');
if(v105&&(v107||Number(target.split('.')[3])>=3)&&process.argv.includes('--ui'))tests.push('tests/test-region-locale-ui.cjs');
if(v107&&process.argv.includes('--ui'))tests.push('tests/test-v107-catalog.cjs','tests/test-panel-window-ui.cjs');
const out=path.resolve(process.env.WUWA_TEST_DISTRIBUTION_DIR||path.join(root,'dist/local-'+target));fs.mkdirSync(out,{recursive:true});
const failed=[];
for(const file of tests){
 try{cp.execFileSync(process.execPath,[file],{cwd:root,env:{...process.env,WUWA_TEST_DISTRIBUTION_DIR:out},stdio:'pipe'});console.log('PASS '+file)}
 catch(error){failed.push(file);console.error('FAIL '+file);process.stderr.write(error.stdout||'');process.stderr.write(error.stderr||'')}
}
fs.writeFileSync(path.join(out,'suite-verification.json'),JSON.stringify({target,passed:failed.length===0,tests,failed,realAccountOrHardwareTested:false,realMouseHookTested:false},null,2));
if(failed.length)process.exitCode=1;
