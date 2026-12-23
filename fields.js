// The kind of thing each invention is, used for colour and for filtering the tree
window.FIELDS={making:["Making","#ddd0ba"],engines:["Engines","#e2c9c8"],electric:["Electricity","#c9ddc4"],messages:["Messages","#c5d5e4"],computing:["Computing","#d3cbe0"],light:["Light and space","#c3dcd9"]};
window.FIELD_OF=Object.fromEntries(Object.entries({
making:"go screw type press paperloom jacquard cannon meat line celluloid mauve prontosil",
engines:"governor newcomen watt loco otto bicycle car plane",
electric:"pile magnet geissler sprengel crookes bulb valve triode crt magnetron oven transistor ic",
messages:"telegraph phone phono film kineto radio tv cd smart",
computing:"analytical eniac baby barcode qr scanner arpanet web cpu",
light:"specs scope micro xray radar maser laser atomic sputnik transit gps"
}).flatMap(([f,ids])=>ids.split(" ").map(i=>[i,f])));
