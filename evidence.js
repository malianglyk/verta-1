'use strict';
// Table 7 reproduces the reported statistics. The paper has no per-turn time series.
function turnsView(){
  const rows=[
    ['Trials','测试次数','4','4'],
    ['Mean signed error','平均有符号误差','+0.165°','−0.175°'],
    ['Mean absolute error','平均绝对误差','0.350°','0.265°'],
    ['Sample SD of signed error','有符号误差的样本标准差','0.383°','0.237°'],
    ['Maximum absolute error','最大绝对误差','0.50°','0.31°'],
    ['Mean completion time','平均完成时间','11.27 s','10.83 s']
  ];
  inside.innerHTML = '<div class="dialog-copy evidence"><div class="label">'+tr('Table 7 · Research paper, p. 16','表 7 · 论文第 16 页')+
    '</div><h2 id="popupTitle">'+tr('Ground-level turns','地面转向测试')+
    '</h2><p>'+tr('We used the same firmware for all eight turns on horizontal acrylic. A JY61P sensor measured the change in heading at motor cutoff.','在水平亚克力板上用同一版固件共测试 8 次。JY61P 传感器记录电机停止驱动时的相对航向变化。')+
    '</p><table aria-labelledby="popupTitle"><thead><tr><th scope="col">'+tr('Metric','指标')+'</th><th scope="col">'+tr('Left','左转')+' (+90°)</th><th scope="col">'+tr('Right','右转')+' (−90°)</th></tr></thead><tbody>'+
    rows.map(([en,zh,l,r])=>'<tr><th scope="row">'+tr(en,zh)+'</th><td>'+l+'</td><td>'+r+'</td></tr>').join('')+
    '</tbody></table><p>'+tr('The largest left-turn error reached the firmware limit of 0.50°. We still need to measure how much glass the roller covers over a series of passes.','左转最大绝对误差达到固件设定的 0.50° 容差上限。连续多次清洁的实际覆盖率仍待测量。')+'</p></div>';
}
// Original trial order, in N. No pull-off values were recorded on stained surfaces.
function cupsView(){
  const data=[
    ['A','SP-40','Single-layer sponge','单层海绵',[7.5,9,6.5,9.5,6.5],[14,12,11,14.5,13.5]],
    ['B','BT-40C','Multilayer sponge','多层海绵',[16,14,18,17.5,14.5],[18,16,15.5,14.5,16.5]],
    ['C','SP-40','Single-layer silicone','单层硅胶',[17.5,17.5,16.5,17,16],[15,14.5,15.5,16,14.5]],
    ['D','MP-40C','Multilayer silicone','多层硅胶',[44.5,45,44,44.5,44.5],[35,39.5,38,39,38.5]]
  ];
  const surfaces=[tr('Clean','干净面'),tr('Wetted','有水膜'),tr('Stained','污渍面')];
  const mean=v=>v.reduce((s,n)=>s+n,0)/v.length;
  const sd=v=>Math.sqrt(v.reduce((s,n)=>s+(n-mean(v))**2,0)/(v.length-1));
  const stats=v=>'<td><span>'+mean(v).toFixed(2)+'</span> ± '+sd(v).toFixed(2)+'</td>';
  const records=data.map(([id,model,en,zh,dry,wet])=>'<tr><th scope="row">'+id+' · '+model+'<small>'+tr(en,zh)+'</small></th>'+stats(dry)+stats(wet)+'<td>0 / 5</td></tr>').join('');
  const trials=data.map(([id,model,en,zh,dry,wet])=>'<div class="readings"><h4>'+id+' · '+model+' · '+tr(en,zh)+'</h4>'+
    [dry,wet].map((values,i)=>'<div><span>'+surfaces[i]+'</span>'+values.map(n=>'<b>'+n.toFixed(1)+'</b>').join('')+'</div>').join('')+
    '<div><span>'+surfaces[2]+'</span><em>'+tr('No seal in all five attempts','五次均未吸附')+'</em></div></div>').join('');
  inside.innerHTML='<div class="dialog-copy evidence cups"><div class="label">'+tr('60 trials · Paper §5.2 · Fig. 7','60 次实验 · 论文第 5.2 节 · 图 7')+
    '</div><h2 id="popupTitle">'+tr('Stationary suction cups','驻位吸盘实验')+'</h2><p>'+
    tr('All four cups held in every clean and wetted trial. The MP-40C led on both surfaces. Even its lowest wet reading (35.0 N) exceeded the best wet reading of the other cups (18.0 N).','四种吸盘在干净和有水膜的表面全部吸附成功。MP-40C 两组平均吸力均最高。其有水膜时的最低值为 35.0 N，仍高于另外三款在同一条件下的最高值 18.0 N。')+
    '</p><table aria-label="'+tr('Cup comparison','吸盘对照')+'"><thead><tr><th scope="col">'+tr('Specimen','样品')+'</th><th scope="col">'+surfaces[0]+' (N)</th><th scope="col">'+surfaces[1]+' (N)</th><th scope="col">'+surfaces[2]+'</th></tr></thead><tbody>'+records+
    '</tbody></table><p class="footnote">'+tr('Clean and wetted values show the mean ± sample SD of five successful trials each. The stained column counts successful holds. No force could be measured when a cup failed to seal.','干净面和有水膜两列为各 5 次成功实验的平均吸力 ± 样本标准差。污渍面列为成功次数，未吸附时无法测得吸力。')+
    '</p><h3>'+tr('Individual readings (N)','逐次读数（N）')+'</h3><p class="footnote">'+tr('Trials 1 to 5 run from left to right.','从左至右依次为第 1 至第 5 次。')+'</p>'+trials+
    '<button class="text-link" data-gallery="11">'+tr('See Figure 7','查看图 7')+icon('go')+'</button></div>';
}
