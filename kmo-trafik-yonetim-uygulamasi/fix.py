import sys

with open('app.js', 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace(
    '<select id="vBrandSelect_${i}" style="background-color:rgba(10,51,96,0.3); border-color:#ff9800" onchange="app.toggleBrandInput(${i})">\n                  ${brandOptionsHtml}',
    '<select id="vBrandSelect_${i}" style="background-color:rgba(10,51,96,0.3); border-color:#ff9800" onchange="app.toggleBrandInput(${i})">\n                  <option value="" disabled selected>Seçiniz</option>\n                  ${brandOptionsHtml}'
)

content = content.replace(
    '<select id="vType_${i}" style="background-color:rgba(10,51,96,0.3); border-color:#ff9800">\n                   <option value="Otomobil">Otomobil</option>',
    '<select id="vType_${i}" style="background-color:rgba(10,51,96,0.3); border-color:#ff9800">\n                   <option value="" disabled selected>Seçiniz</option>\n                   <option value="Otomobil">Otomobil</option>'
)

content = content.replace(
    '<select id="vPurpose_${i}" style="background-color:rgba(10,51,96,0.3); border-color:#ff9800">\n                   <option value="Özel">Özel</option>',
    '<select id="vPurpose_${i}" style="background-color:rgba(10,51,96,0.3); border-color:#ff9800">\n                   <option value="" disabled selected>Seçiniz</option>\n                   <option value="Özel">Özel</option>'
)

content = content.replace(
    '<strong>Marka/Cins:</strong> ${v.brand} / ${v.type} <br>',
    '<strong>Marka/Cins:</strong> ${v.brand || \'Seçilmedi\'} / ${v.type || \'Seçilmedi\'} <br>'
)

content = content.replace(
    '<strong>Kullanım Amacı:</strong> ${v.purpose} <br>',
    '<strong>Kullanım Amacı:</strong> ${v.purpose || \'Seçilmedi\'} <br>'
)

with open('app.js', 'w', encoding='utf-8', newline='') as f:
    f.write(content)
