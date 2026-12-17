const fs=require('node:fs'),assert=require('node:assert/strict')
const game=fs.readFileSync('dist/Crab-Bucket-v'+fs.readFileSync('VERSION','utf8').trim()+'.html','utf8').split('<script>')[1].split('</script>')[0]
const mocks=fs.readFileSync('tests/simulation.txt','utf8').split('// GAME CODE')[0]
new Function('check',mocks+game+`
check.equal(camEligible([{h:16},{h:0}],{floor:1}),false)
check.equal(camEligible([{h:15},{h:0}],null),true)
check.equal(camEligible([{h:0},{h:0}],null),true)
check.equal(camEligible([{h:0},{h:40}],null),true)
check.equal(camEligible([{h:90},{h:0}],{floor:20}),true)
check.equal(camEligible([{h:90},{h:0}],{floor:3,path:[{playerCrab:true}]}),true)
for(let i=0;i<45;i++){t=i;captureFight()}
check.equal(historyFrames.length,26)
check.equal(historyFrames[0].tick,19)
console.log('Replay tests passed')
`)(assert)
