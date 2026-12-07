/* Catálogo complementar: estimativas genéricas arredondadas por 100 g.
   Não é uma transcrição validada da TACO. Confirme pelo rótulo ou tabela oficial. */
const EXTRA_FOODS = `
Arroz parboilizado cozido|123|2.9
Arroz branco cru|358|7.2
Arroz integral cru|360|7.3
Arroz à grega|145|3
Risoto de frango|155|8
Feijão branco cozido|140|9
Feijão fradinho cozido|78|5.1
Feijão vermelho cozido|127|8.7
Feijão tropeiro|152|10
Lentilha cozida|93|6.3
Grão-de-bico cozido|164|8.9
Ervilha cozida|84|5.4
Soja cozida|173|16.6
Tofu|76|8
Milho verde cozido|98|3.2
Milho em conserva|98|3.2
Cuscuz de milho cozido|113|2.2
Polenta cozida|70|1.5
Polenta frita|250|3
Quinoa cozida|120|4.4
Aveia em flocos|394|14
Farelo de aveia|246|17
Granola|440|10
Cereal de milho|370|7
Farinha de trigo|360|10
Farinha de aveia|390|14
Fubá|353|7.2
Goma de tapioca hidratada|230|0.2
Tapioca pronta sem recheio|230|0.2
Pão integral|253|9.4
Pão de forma branco|265|9
Pão de queijo|363|5.1
Pão sírio|275|9
Pão de leite|290|8
Pão de hambúrguer|280|9
Torrada|390|11
Biscoito água e sal|430|10
Biscoito cream cracker|432|10
Biscoito maisena|443|8
Biscoito recheado chocolate|480|6
Macarrão integral cozido|124|5.3
Macarrão ao molho de tomate|130|4.5
Macarrão à bolonhesa|160|8
Macarrão instantâneo preparado|140|3
Nhoque cozido|180|5
Lasanha à bolonhesa|160|9
Panqueca de carne|210|10
Batata inglesa assada|93|2.5
Batata inglesa frita|300|3.5
Batata inglesa crua|64|1.8
Batata-doce assada|90|2
Batata-doce frita|250|2
Batata palha|540|5
Purê de batata|100|2
Mandioca frita|300|1.5
Mandioquinha cozida|80|0.9
Inhame cozido|116|1.5
Abóbora cabotiá cozida|48|1.4
Abóbora moranga cozida|29|0.4
Abobrinha grelhada|30|1.3
Abobrinha refogada|35|1.2
Berinjela cozida|19|0.7
Berinjela grelhada|35|1
Beterraba crua|49|1.9
Beterraba cozida|32|1.3
Cenoura crua|34|1.3
Chuchu cozido|19|0.4
Couve refogada|90|1.7
Couve crua|27|2.9
Couve-flor cozida|19|1.2
Espinafre cozido|23|3
Repolho branco cru|17|0.9
Repolho roxo cru|31|1.9
Rúcula crua|13|1.8
Agrião cru|17|2.7
Pepino cru|10|0.9
Pimentão verde cru|21|1.1
Pimentão vermelho cru|23|1
Cebola crua|39|1.7
Alho cru|113|7
Quiabo cozido|22|1.9
Vagem cozida|35|1.9
Palmito em conserva|23|1.8
Cogumelo champignon|22|3
Abacate cru|96|1.2
Abacaxi cru|48|0.9
Acerola crua|33|0.9
Ameixa crua|53|0.8
Banana nanica crua|92|1.4
Banana maçã crua|87|1.8
Banana da terra cozida|116|1.3
Banana da terra frita|240|1.5
Caju cru|43|1
Caqui cru|71|0.4
Coco fresco|406|3.7
Goiaba vermelha crua|54|1.1
Jabuticaba crua|58|0.6
Kiwi cru|51|1.3
Laranja pera crua|37|1
Limão cru|32|0.9
Manga palmer crua|72|0.4
Maracujá cru|68|2
Melancia crua|33|0.9
Melão cru|29|0.7
Morango cru|30|0.9
Pera crua|53|0.6
Pêssego cru|36|0.8
Pitaya crua|57|1.1
Tangerina ponkan crua|38|0.8
Uva itália crua|53|0.7
Uva passa|299|3.1
Açaí polpa sem açúcar|70|1
Açaí com xarope de guaraná|110|0.7
Mamão papaia cru|40|0.5
Ovo de galinha frito|240|15.6
Ovo de galinha mexido|160|11
Ovo de galinha cru|143|13
Omelete simples|154|10.5
Ovo de codorna cozido|177|13.7
Clara de ovo cozida|59|13.4
Gema de ovo cozida|320|16
Peito de frango sem pele assado|165|31
Peito de frango sem pele frito|220|29
Peito de frango desfiado cozido|163|31.5
Frango empanado frito|270|19
Coxa de frango sem pele cozida|167|26
Coxa de frango com pele assada|215|28
Sobrecoxa de frango sem pele assada|233|29
Sobrecoxa de frango com pele assada|260|28
Asa de frango assada|260|24
Frango inteiro assado com pele|240|27
Fígado de frango cozido|167|24
Patinho bovino cozido|220|32
Acém bovino cozido|215|27
Acém bovino moído cozido|230|26
Alcatra bovina assada|235|30
Contrafilé bovino grelhado|278|32
Filé mignon bovino grelhado|220|32
Picanha bovina grelhada com gordura|289|26
Picanha bovina grelhada sem gordura|238|31
Maminha bovina grelhada|153|31
Costela bovina assada|373|28
Músculo bovino cozido|194|31
Cupim bovino assado|330|25
Fígado bovino grelhado|225|30
Bife bovino frito|260|28
Carne seca cozida|263|36
Almôndega bovina frita|272|18.2
Hambúrguer bovino grelhado|250|25
Bisteca suína grelhada|280|29
Pernil suíno assado|262|32
Costela suína assada|402|30
Lombo suíno grelhado|200|30
Bacon frito|540|37
Linguiça toscana assada|296|20
Linguiça calabresa frita|320|18
Salsicha cozida|260|12
Mortadela|269|12
Presunto cozido|128|14
Peito de peru fatiado|105|17
Salame|400|22
Tilápia cozida|128|26
Tilápia frita|200|25
Sardinha assada|164|32
Sardinha em óleo escorrida|208|25
Atum em água escorrido|116|26
Atum em óleo escorrido|198|29
Salmão assado|230|25
Merluza assada|122|26
Merluza frita|192|26
Bacalhau cozido|105|23
Camarão cozido|99|24
Camarão frito|200|20
Lula cozida|92|16
Leite desnatado|34|3.4
Leite semidesnatado|46|3.3
Leite em pó integral|496|25
Iogurte natural integral|61|3.5
Iogurte natural desnatado|41|3.8
Iogurte de morango|70|2.7
Iogurte grego natural|100|6
Queijo minas frescal|264|17.4
Queijo minas padrão|330|22
Queijo prato|360|23
Queijo parmesão|453|35
Ricota|140|12.6
Queijo cottage|98|11
Requeijão cremoso|257|9.6
Cream cheese|340|6
Creme de leite|221|2
Leite condensado|313|7.7
Margarina|600|0
Óleo de soja|884|0
Óleo de coco|884|0
Amendoim torrado|606|22.5
Castanha de caju torrada|570|18
Castanha-do-pará|643|14.5
Nozes|620|14
Amêndoa|579|21
Pasta de amendoim|590|25
Chia|486|17
Linhaça|495|14
Semente de girassol|584|21
Mel|309|0.3
Açúcar refinado|387|0
Achocolatado em pó|400|4
Chocolate ao leite|540|7
Chocolate amargo|550|7
Doce de leite|306|5.5
Brigadeiro|350|5
Goiabada|269|0.6
Paçoca|487|16
Bolo de chocolate|370|5
Bolo de cenoura|350|5
Bolo de fubá|330|6
Sorvete de creme|207|3.5
Pudim de leite|220|6
Gelatina preparada|65|1.5
Gelatina zero preparada|8|1.5
Coxinha de frango frita|283|10
Pastel de carne frito|390|10
Pastel de queijo frito|420|9
Esfiha de carne assada|270|12
Empada de frango assada|358|7
Kibe frito|260|14
Pizza de muçarela|270|12
Pizza de calabresa|290|13
Hambúrguer com pão|260|13
Cachorro-quente|230|9
Feijoada|117|8.7
Estrogonofe de frango|160|13
Estrogonofe de carne|175|13
Frango à parmegiana|230|19
Bife à parmegiana|245|20
Farofa pronta|400|5
Vinagrete|50|1
Molho de tomate|40|1.5
Ketchup|100|1
Mostarda|65|4
Maionese|680|1
Café coado sem açúcar|9|0.7
Café com leite sem açúcar|36|1.7
Chá sem açúcar|1|0
Suco de laranja natural|45|0.7
Suco de uva integral|60|0.3
Suco de maracujá sem açúcar|39|0.7
Água de coco|22|0.3
Refrigerante comum|42|0
Refrigerante zero|0|0
Energético comum|45|0
Energético zero|3|0
Whey protein concentrado genérico|390|75
`.trim().split('\n').map((line,i)=>{const [name,kcal,protein]=line.split('|');return {id:'extra-'+i,name,kcal:Number(kcal),protein:Number(protein),estimated:true};});
