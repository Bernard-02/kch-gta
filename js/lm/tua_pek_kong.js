// 大伯公廟（壽山亭）：整組建築的登記檔，三個部分各自一個檔案，加上外圈人行道的小物 tpk_street.js（說明見 tpk_plan.js）
import ground from './tpk_ground.js';
import hall from './tpk_hall.js';
import gate from './tpk_gate.js';
import street from './tpk_street.js';
export default function build(site, kit) { ground(site, kit); hall(site, kit); gate(site, kit); street(site, kit); }
