// The timeline's stories: a headline for a checked link. The text is the link's own sentence.
window.STORIES=[
["screw","press","From grapes to pages"],
["specs","scope","A spectacle maker looks further"],
["cannon","watt","The cannon borer and the steam engine"],
["watt","loco","Getting round Watt’s patent"],
["jacquard","analytical","A computer fed like a loom"],
["telegraph","phono","Playing back the telegraph"],
["phono","kineto","A phonograph for the eye"],
["bicycle","plane","Two bicycle makers leave the ground"],
["bulb","valve","A stray current in the light bulb"],
["meat","line","A slaughterhouse, running in reverse"],
["mauve","prontosil","The dye that became a medicine"],
["analytical","eniac","The ancestor that wasn’t"],
["magnetron","oven","A candy bar melts"],
["crt","baby","A screen that remembers"],
["telegraph","barcode","Dots and dashes in the sand"],
["sputnik","transit","Listening to Sputnik"],
["laser","scanner","A light that reads stripes"],
["go","qr","Car parts and a board game"]
].map(([from,to,title])=>({title,edge:EDGES.find(e=>e.from===from&&e.to===to)}));
