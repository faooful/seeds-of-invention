// 3D models: what each one shows and where it came from. "scan" = the real object, "nasa" = made by NASA, "built" = made here from the photograph on the card.
// turn = stands the model upright, in degrees. shade = darkens a model that is nearly white. tilt = [turn, lean] in degrees for the first view.
window.MODELS={
"plough": {"tilt": [150, 30], "what": "A John Deere plough, 1838", "by": "Smithsonian National Museum of American History", "page": "https://n2t.net/ark:/65665/ng49ca746ab-d0b6-704b-e053-15f76fa0b4fa", "kind": "scan"},
"canopener": {"what": "A bully beef can opener from the First World War", "by": "Smithsonian National Museum of African American History and Culture", "page": "http://n2t.net/ark:/65665/fd587249bd3-780b-4b30-9de6-8c72e95899d0", "kind": "scan"},
"porcelain": {"turn": [90, 63.6, 0], "what": "A Chinese porcelain vase, 1662 to 1722", "by": "Smithsonian National Museum of Asian Art", "page": "http://n2t.net/ark:/65665/ye33c798d33-dc71-4235-8ee8-e2cd50ba2eab", "kind": "scan"},
"ecg": {"what": "A 1960s prototype digital heart monitor by Dr. L. Julian Haywood", "by": "Smithsonian National Museum of African American History and Culture", "page": "http://n2t.net/ark:/65665/fd5e172f8d9-864c-4575-a2b0-a4de7cfd0b74", "kind": "scan"},
"telegraph": {
"what": "Morse and Vail’s telegraph key, 1844",
"by": "Smithsonian National Museum of American History",
"page": "https://n2t.net/ark:/65665/ng49ca746a9-46b1-704b-e053-15f76fa0b4fa",
"kind": "scan"
},
"relay": {
"tilt": [-30, 32],
"turn": [-90, 0, 0],
"what": "A telegraph relay by Chester, about 1860",
"by": "Smithsonian National Museum of American History",
"page": "https://n2t.net/ark:/65665/ng49ca746a5-3a3a-704b-e053-15f76fa0b4fa",
"kind": "scan"
},
"coil": {
"what": "Charles Page’s induction coil, patent model, about 1868",
"by": "Smithsonian National Museum of American History",
"page": "https://n2t.net/ark:/65665/ng49ca746b1-fe41-704b-e053-15f76fa0b4fa",
"kind": "scan"
},
"motor": {
"what": "Thomas Davenport’s electric motor, patent model, about 1837",
"by": "Smithsonian National Museum of American History",
"page": "https://n2t.net/ark:/65665/ng49ca746ab-d1df-704b-e053-15f76fa0b4fa",
"kind": "scan"
},
"pile": {
"tilt": [-30, 24],
"what": "Joseph Henry’s trough battery of 1832, a later battery than Volta’s",
"by": "Smithsonian National Museum of American History",
"page": "https://n2t.net/ark:/65665/ng49ca746a5-1ff7-704b-e053-15f76fa0b4fa",
"kind": "scan"
},
"pottery": {
"turn": [-90, 0, 0],
"what": "A colonoware pot from South Carolina, 18th century",
"by": "Smithsonian National Museum of African American History and Culture",
"page": "http://n2t.net/ark:/65665/fd5be845410-4985-4095-bf70-f4c4cba40235",
"kind": "scan"
},
"bronze": {
"what": "A Chinese bronze wine container, about 1100 BCE",
"by": "Smithsonian National Museum of Asian Art",
"page": "http://n2t.net/ark:/65665/ye335879a27-d65c-4ae1-a94e-ee0429770c86",
"kind": "scan"
},
"plane": {
"shade": 0.62,
"tilt": [-40, 12],
"what": "The 1903 Wright Flyer",
"by": "Smithsonian National Air and Space Museum",
"page": "http://n2t.net/ark:/65665/nv9aa91e7c2-85b2-4904-aff0-d990694b6f1d",
"kind": "scan"
},
"x1": {
"what": "The Bell X-1 of 1946",
"by": "Smithsonian National Air and Space Museum",
"page": "http://n2t.net/ark:/65665/nv99a205dd3-3969-43d2-971c-d3d3e6c6b1f2",
"kind": "scan"
},
"shuttle": {
"turn": [-90, 0, 0],
"what": "Space Shuttle Discovery",
"by": "Smithsonian National Air and Space Museum",
"page": "http://n2t.net/ark:/65665/nv90f447f4d-55c5-4511-90c3-86bd30bfdbfc",
"kind": "scan"
},
"lm": {
"what": "Apollo Lunar Module",
"by": "NASA",
"page": "https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/Apollo%20Lunar%20Module",
"kind": "nasa"
},
"hubble": {
"what": "Hubble Space Telescope",
"by": "NASA",
"page": "https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/Hubble%20Space%20Telescope%20(A)",
"kind": "nasa"
},
"iss": {
"shade": 0.8,
"what": "International Space Station",
"by": "NASA",
"page": "https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/International%20Space%20Station%20(ISS)%20(B)",
"kind": "nasa"
},
"jwst": {
"shade": 0.8,
"what": "James Webb Space Telescope",
"by": "NASA",
"page": "https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/James%20Webb%20Space%20Telescope%20(B)",
"kind": "nasa"
},
"mir": {
"shade": 0.75,
"what": "Mir space station",
"by": "NASA",
"page": "https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/Mir",
"kind": "nasa"
},
"saturn": {
"what": "Saturn V",
"by": "NASA",
"page": "https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/Saturn%20V",
"kind": "nasa"
},
"skylab": {
"what": "Skylab",
"by": "NASA",
"page": "https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/Skylab",
"kind": "nasa"
},
"voyager": {
"what": "Voyager",
"by": "NASA",
"page": "https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/Voyager%20Probe%20(B)",
"kind": "nasa"
},
"explorer1": {
"what": "The Jupiter-C rocket that carried Explorer 1",
"by": "NASA",
"page": "https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/Explorer%20Jupiter-C%20Rocket",
"kind": "nasa"
},
"bulb": {
"what": "An Edison lamp of 1880",
"by": "Seeds of Invention",
"page": "",
"kind": "built",
"src": "bulb"
},
"abacus": {
"tilt": [-25, 8],
"what": "A Russian abacus, a schoty",
"by": "Seeds of Invention",
"page": "",
"kind": "built",
"src": "abacus"
},
"pennyfarthing": {
"what": "The Ariel, from a period advertisement",
"by": "Seeds of Invention",
"page": "",
"kind": "built",
"src": "pennyfarthing"
}
};
