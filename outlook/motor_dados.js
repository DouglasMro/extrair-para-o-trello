const MOTOR_DADOS = {
"leitor": {
"TIPOS": [
[
"retorno de emprestimo|devolu",
"Retorno de empréstimo"
],
[
"pre[ -]?montagem",
"Pré-montagem"
],
[
"separa",
"Separação"
],
[
"analise",
"Análise"
],
[
"recolh",
"Recolhimento"
],
[
"reforma",
"Reforma"
],
[
"armazen",
"Armazenagem"
],
[
"movimenta",
"Movimentação"
],
[
"montagem",
"Montagem"
],
[
"agrup",
"Agrupamento"
],
[
"localiza",
"Localização"
],
[
"desprodu",
"Desprodução"
],
[
"emprestimo",
"Empréstimo"
],
[
"acao interna",
"Ação interna"
],
[
"descart",
"Descarte"
],
[
"inventari",
"Inventário"
],
[
"recebimento",
"Recebimento"
]
],
"LUGAR": {
"p": "\\b(aprt|apto|apt|ap|apartamento|externa|interna|casa|quarto|sala|barraco|clube|mansao|gaiola|estudio|hotel|hospital|palacio|fazenda|delegacia|escritorio|resort|loja|bar|restaurante|consultorio|cela|pensao|cabine|igreja|escola|tribunal|sede|predio|galpao|area|teste|sitio|praca|rua|\\d+)\\b",
"f": ""
},
"ABREVIACOES": {
"\\baprt\\.?\\b": "Apartamento",
"\\bapto\\.?\\b": "Apartamento",
"\\bapt\\.?\\b": "Apartamento",
"\\bap\\.?\\b": "Apartamento",
"\\bqto\\b": "Quarto",
"\\bcoz\\b": "Cozinha"
},
"MINUSCULAS": [
"a",
"ao",
"aos",
"com",
"da",
"das",
"de",
"do",
"dos",
"e",
"em",
"na",
"nas",
"no",
"nos",
"o",
"para",
"é"
],
"SIGLAS": {
"avb2": "Avenida Brasil 2",
"lmt": "Lá na Minha Terra",
"tgs": "Três Graças",
"ntdi": "Nos Tempos do Imperador",
"lnmt": "Lá na Minha Terra",
"cace": "Coração Acelerado",
"anda": "A Nobreza do Amor"
},
"SIGLA": {
"p": "[A-Za-z]{2,5}\\d{1,2}",
"f": ""
},
"LOCAIS": [
[
"armazenagem especial\\s*a\\s*/?\\s*b|armazenagem especial",
"Armazenagem especial A/B"
],
[
"pre[ -]?montagem|\\bpre\\b(?= segunda| montagem)|\\b(?:na|para a|pra|entra na|entrar na) pre\\b(?![-\\w])",
"Pré-montagem"
],
[
"\\bdoca\\b",
"Doca"
],
[
"gaiola\\s+([a-z]|\\d{1,3})\\b(?!\\s+(?:de|da|do)\\b)",
"Gaiola {0}"
],
[
"galpao de obras",
"Galpão de obras"
],
[
"estudio\\s+([a-z]|\\d{1,2})\\b(?!\\s*/\\s*\\d)",
"Estúdio {0}"
],
[
"\\bno estudio\\b|\\bpara o estudio\\b",
"Estúdio"
],
[
"carro\\s+(mg\\s?\\d\\s?\\d{2,4}|\\d{4,5})",
"Carro {0}"
],
[
"\\bmg\\s?4\\b",
"MG4"
]
],
"GRAVACAO": {
"p": "^(est|estudio|estudios)$",
"f": ""
},
"SGPC": {
"p": "^id\\s*(?:sgpc)?\\s*[:\\-]?\\s*(\\d{4,7})$",
"f": ""
},
"GENERICO_ASSUNTO": {
"p": "^(pecas?|pecas existentes|material|materiais|itens|urgente|re|enc|fw|fwd)$",
"f": ""
}
},
"pedido_texto": {
"ACAO": "movimenta(?:c|ç)(?:a|ã)o|movimentar|retirada|retirar|entrega|entregar|envio|enviar|empr(?:e|é)stimo|separa(?:c|ç)(?:a|ã)o|separar|transporte|transportar|levar|devolu(?:c|ç)(?:a|ã)o|devolver|recolhimento|recolher",
"FIM_DO_ITEM": "(?=\\s+(?:informad|indicad|abaixo|acima|em\\s+anexo|anexad|segue|seguem|conforme|que\\s|para\\b|pra\\b|at(?:e|é)\\b|ao\\b|à\\b|aos\\b|no\\s+dia|dia\\b|amanh|hoje|do\\s+setor|da\\s+(?:sala|doca)|-\\s|–\\s|id\\b)|\\s*[,.;:!?\\n(]|\\s*$)",
"ITEM": {
"p": "\\b(?:movimenta(?:c|ç)(?:a|ã)o|movimentar|retirada|retirar|entrega|entregar|envio|enviar|empr(?:e|é)stimo|separa(?:c|ç)(?:a|ã)o|separar|transporte|transportar|levar|devolu(?:c|ç)(?:a|ã)o|devolver|recolhimento|recolher)\\s+(?:d[aoe]s?|um|uma|uns|umas)\\s+(?P<itens>[^\\n]+?)(?=\\s+(?:informad|indicad|abaixo|acima|em\\s+anexo|anexad|segue|seguem|conforme|que\\s|para\\b|pra\\b|at(?:e|é)\\b|ao\\b|à\\b|aos\\b|no\\s+dia|dia\\b|amanh|hoje|do\\s+setor|da\\s+(?:sala|doca)|-\\s|–\\s|id\\b)|\\s*[,.;:!?\\n(]|\\s*$)",
"f": "i"
},
"GENERICO": [
"coisa",
"coisas",
"item",
"itens",
"lista",
"materiais",
"material",
"mesma",
"mesmas",
"mesmo",
"mesmos",
"objeto",
"objetos",
"peca",
"pecas",
"produto",
"produtos",
"seguinte",
"seguintes",
"sobra",
"sobras"
],
"NUMEROS": {
"um": 1,
"uma": 1,
"dois": 2,
"duas": 2,
"tres": 3,
"quatro": 4,
"cinco": 5,
"seis": 6,
"sete": 7,
"oito": 8,
"nove": 9,
"dez": 10
},
"DESTINO": {
"p": "\\b(?:para|pra|at(?:e|é))\\s+(?:(?:o|a|os|as|ao)\\s+)?(?P<d>[^\\n]+?)(?=\\s+-\\s|\\s+–\\s|\\s+id\\b|\\s*[,.;:!?\\n(]|\\s+(?:no\\s+dia\\b|dia\\b|em\\b|amanh|hoje\\b|a\\s+partir)|\\s*$)",
"f": "i"
},
"CODIGO_DE_CONTEUDO": {
"p": "[A-Za-z]{2,5}\\d{1,3}",
"f": ""
},
"CODIGO": {
"p": "\\bID\\s*(?:SGPC)?\\s*[:\\-]?\\s*(\\d{4,7})\\b",
"f": "i"
},
"ROTULO_DATA": {
"p": "\\bdata\\s+(?:de|da|do)\\s+(?P<o>movimenta\\w*|entrega|envio|necessidade|sa(?:i|í)da|recolhimento|devolu\\w*|retorno)\\s*[:\\-]?\\s*(?P<d>\\d{1,2}/\\d{1,2}(?:/\\d{2,4})?)",
"f": "i"
},
"VOLTA": [
"recolh",
"devolu",
"retorno"
],
"ITEM_DITO": {
"p": "\\b(?:o\\s+)?(?:material|materiais|pe(?:c|ç)as?|itens?|objetos?)\\s+(?:seria|seriam|sera|será|é|e|são|sao|eh)\\s+(?P<art>um|uma|uns|umas|o|a|os|as)\\s+(?P<itens>[^\\n.;!?]+?)(?=\\s*[.;!?\\n]|\\s*$)",
"f": "i"
},
"ORIGEM": {
"p": "\\bpe(?:c|ç)as\\s+(?:existentes\\s+|utilizadas\\s+|usadas\\s+|que\\s+est(?:a|ã)o\\s+)?(?:d[oa]s?|n[oa]s?)\\s+(?:cen(?:a|á)rio\\s+(?:d[oa]s?\\s+)?)?(?P<o>[^\\n]+?)(?=\\s+(?:para|pra|at(?:e|é)|no\\s+dia|dia\\b|em\\s+\\d)|\\s*[,.;:!?\\n(]|\\s*$)",
"f": "i"
},
"ORIGEM_EXISTENTES": {
"p": "\\bpe(?:c|ç)as\\s+existentes\\s+(?:d[aoe]s?|n[oa]s?)\\s+(?:cen(?:a|á)rio\\s+(?:d[oa]s?\\s+)?)?(?P<o>[^\\n]+?)(?=\\s+(?:para|pra|at(?:e|é)|no\\s+dia|dia\\b|em\\s+\\d)|\\s*[,.;:!?\\n(]|\\s*$)",
"f": "i"
},
"ONDE_ESTA": {
"p": "\\b(?:material|materiais|pe(?:c|ç)as?|itens?|objetos?)\\s+(?:j(?:a|á)\\s+)?(?:est(?:a|á|ao|ão)|fica|ficam|se\\s+encontra|se\\s+encontram|encontra-se)\\s+(?P<prep>n[oa]s?|em)\\s+(?P<o>[^\\n]+?)(?=\\s+(?:para|pra|at(?:e|é)|e\\s|no\\s+dia|dia\\b)|\\s*[,.;:!?\\n(]|\\s*$)",
"f": "i"
},
"ENTREGAR_PARA": {
"p": "\\b(?i:entreg\\w*|deixar|levar)\\b[^\\n.;!?]{0,60}?\\b(?i:para|pra|com)\\s+(?:(?i:o|a)\\s+)?(?P<arroba>@)?(?P<p>[A-Za-zÀ-ÿ]+(?:\\s+[A-ZÀ-Ý][a-zà-ÿ]+){0,3})",
"f": ""
},
"NAO_E_PESSOA": {
"p": "^(?:pre|estudio|galpao|doca|gaiola|carro|mg\\d|setor|sala|cenario|armazen|expedi|laca|marcenaria|deposito|o|a|os|as|ele|ela|eles|elas|nos|voce|voces|mim|equipe|producao)\\b",
"f": ""
},
"ESSA_PECA": {
"p": "\\b(?:essa|esta|dessa|desta|nessa|nesta)s?\\s+pe(?:c|ç)as?\\b",
"f": "i"
},
"PECA_CITADA": {
"p": "\\bpe(?:c|ç)a\\s+(?P<nome>[A-ZÀ-Ý0-9][A-ZÀ-Ý0-9\\-/]*(?:\\s+[A-ZÀ-Ý0-9][A-ZÀ-Ý0-9\\-/]*)*)\\b(?:\\s+(?:d[aoe]s?)\\s+(?P<de>[A-ZÀ-Ý0-9][\\wÀ-ÿ]*(?:\\s+(?:d[aoe]s?\\s+)?[A-ZÀ-Ý0-9][\\wÀ-ÿ]*){0,4}))?",
"f": ""
},
"MESES": {
"janeiro": 1,
"fevereiro": 2,
"marco": 3,
"abril": 4,
"maio": 5,
"junho": 6,
"julho": 7,
"agosto": 8,
"setembro": 9,
"outubro": 10,
"novembro": 11,
"dezembro": 12
},
"DATA_SOLTA": {
"p": "\\b(?P<d>\\d{1,2})\\s*/\\s*(?P<m>\\d{1,2})(?:\\s*/\\s*(?P<a>\\d{2,4}))?\\b|\\b(?P<d2>\\d{1,2})\\s+de\\s+(?P<mes>janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\\b",
"f": ""
},
"TRECHO": {
"p": "[;\\n]|[.!?](?:\\s|$)|,\\s*|\\s+(?:no entanto|entretanto|porem|porém|mas|pois|porque)\\s+",
"f": "i"
},
"PESOS": [
[
3,
"\\bprazo\\b|\\bnecessidade\\b|\\bentrega\\b|\\bentregar\\b|\\bentregue\\b"
],
[
2,
"\\bprecis\\w*|\\bnecessit\\w*|\\bate\\b|\\bpara o dia\\b|\\bpara dia\\b|\\bmont\\w*|\\bpre\\b|\\bpre-montagem"
]
],
"NAO_E_PRAZO": {
"p": "\\bliber\\w*|\\bdisponi\\w*|\\brecolh\\w*|\\bdevolu\\w*|\\bdevolv\\w*|\\bretorn\\w*|\\bdesmont\\w*",
"f": ""
},
"ROTULO_LINHA": {
"p": "^\\s*(?:[-•*]\\s*)?(?P<r>novela|programa|produto|conteudo|cenario|local(?:\\s+(?:de|da)\\s+entrega)?)\\s*[:\\-–]\\s*(?P<v>\\S.*?)\\s*$",
"f": ""
},
"CAMPO_DO_ROTULO": {
"novela": "conteudo",
"programa": "conteudo",
"produto": "conteudo",
"conteudo": "conteudo",
"cenario": "cenario"
},
"PECA_LINHA": {
"p": "^\\s*(?:[-•*]\\s*)?(?:pecas?|itens?)\\s*[:\\-–]\\s*(?P<v>\\S.*?)\\s*$",
"f": ""
}
},
"motor_email": {
"CARROS_DE_ORIGEM": "Carros de Origem:",
"TIPOS": [
[
"nao descart",
"Localização"
],
[
"conferencia (d[ae]ss?[ae]s|d[ao]s) pecas",
"Análise de peças"
],
[
"pre[ -]?montagem",
"Pré-montagem"
],
[
"separa\\w* para (o )?estudio|separa\\w* estudio",
"Separação para estúdio"
],
[
"analise",
"Análise de peças"
],
[
"reforma",
"Reforma"
],
[
"armazen",
"Armazenagem"
],
[
"movimenta|recolh|retorno de emprestimo|devolu",
"Movimentação"
],
[
"montagem",
"Montagem"
]
],
"PREFIXOS": {
"p": "^\\s*((res|re|enc|fw|fwd|rv)\\s*:\\s*)+",
"f": "i"
},
"CORTE": {
"p": "^\\s*(-{2,}\\s*(original message|mensagem original)\\s*-{2,}|_{8,}|(de|from)\\s*:\\s*.+|em .{5,120} escreveu:|on .{5,120} wrote:|enviado do meu|sent from my)\\s*$",
"f": "im"
},
"MESES": {
"janeiro": 1,
"fevereiro": 2,
"marco": 3,
"abril": 4,
"maio": 5,
"junho": 6,
"julho": 7,
"agosto": 8,
"setembro": 9,
"outubro": 10,
"novembro": 11,
"dezembro": 12,
"january": 1,
"february": 2,
"march": 3,
"april": 4,
"may": 5,
"june": 6,
"july": 7,
"august": 8,
"september": 9,
"october": 10,
"november": 11,
"december": 12
},
"CABECALHO": {
"p": "^[ \\t]*(?:de|from)[ \\t]*:[ \\t]*(?P<de>.+)\\n(?:[ \\t]*(?:enviad[oa]s?(?: em)?|sent|date|data)[ \\t]*:[ \\t]*(?P<data>.+)\\n)?(?:[ \\t]*(?:para|to|cc|enviad[oa]s?(?: em)?|sent|date|data)[ \\t]*:.*\\n){0,4}[ \\t]*(?:assunto|subject)[ \\t]*:.*$",
"f": "im"
},
"ESCREVEU": {
"p": "^[ \\t]*(?:em|on) (?P<data>.{5,80}?),? (?P<de>[^,\\n]{3,80}) (?:escreveu|wrote):[ \\t]*$",
"f": "im"
},
"DESPEDIDA": {
"p": "^[ \\t]*(abs|abraços?|att|atenciosamente|obrigad[oa]s?|bjs|beijos|grat[oa]|cordialmente)\\b[,.!: ]*$",
"f": "im"
},
"AVISO_LEGAL": {
"p": "\\*{5,}|este e-?mail e seus anexos|this e-?mail and its attachments",
"f": "i"
},
"CID": {
"p": "\\[cid:(?P<cid>[^\\]]+)\\]",
"f": "i"
},
"PEDE": {
"p": "\\b(por gentileza|por favor|favor|solicit\\w*|program\\w*|separ\\w*|precisamos|preciso|pedimos|gostaria|poderiam|podem|movimentar|enviar|levar)\\b",
"f": ""
},
"MARCA_FORMULARIO": {
"p": "data de necessidade|codigo da solicitacao",
"f": ""
},
"ENTREGUE": {
"p": "\\b(entreg(ue|ues|amos|ou|aram)|expost[ao]s?|enviad[ao]s?|levad[ao]s?|movimentad[ao]s?|retirad[ao]s?|separad[ao]s?)\\b",
"f": ""
},
"FOTO_GRANDE": 102400,
"FOTO_LARGA": 600,
"ID_FORA_DA_SEQUENCIA": 10000,
"EDITAVEIS": [
"tipo_demanda",
"conteudo",
"cenario",
"local_entrega",
"codigo_cliente",
"prazo",
"solicitante"
],
"LIMITE": {
"tipo_demanda": 100,
"conteudo": 200,
"cenario": 200,
"local_entrega": 200,
"codigo_cliente": 40,
"solicitante": 300
},
"SEM_ID": {
"p": "^\\s*ID\\s*\\d*(?:\\.\\d+)?\\s*-\\s*",
"f": "i"
}
},
"formulario": {
"ROTULOS": {
"data de necessidade": "data_necessidade",
"codigo da solicitacao": "codigo",
"analista": "analista",
"local de entrega": "local_entrega",
"fornecedor": "fornecedor"
},
"COLUNAS": [
[
"id peca",
"id_peca"
],
[
"peca",
"peca"
],
[
"dimens",
"dimensoes"
],
[
"qtde",
"qtde"
],
[
"unid",
"unidade"
],
[
"origem",
"origem"
],
[
"observ",
"observacao"
],
[
"imagem",
"imagem"
]
],
"COLUNAS_TABELA": [
[
"peca",
"peca"
],
[
"item",
"peca"
],
[
"descricao",
"peca"
],
[
"quant",
"qtde"
],
[
"qtd",
"qtde"
],
[
"cenario de origem",
"cenario"
],
[
"cenario origem",
"cenario"
],
[
"origem",
"cenario"
],
[
"produto",
"produto"
],
[
"novela",
"produto"
],
[
"programa",
"produto"
],
[
"dimens",
"dimensoes"
],
[
"medida",
"dimensoes"
],
[
"observ",
"observacao"
],
[
"ambiente",
"observacao"
],
[
"obs",
"observacao"
]
],
"APTO": {
"p": "^(APARTAMENTO|APTO|APT|AP)\\.?\\s+((DE|DA|DO|DOS|DAS)\\s+)?",
"f": "i"
}
},
"pedido_pdf": {
"MESES": {
"jan": 1,
"fev": 2,
"feb": 2,
"mar": 3,
"abr": 4,
"apr": 4,
"mai": 5,
"may": 5,
"jun": 6,
"jul": 7,
"ago": 8,
"aug": 8,
"set": 9,
"sep": 9,
"out": 10,
"oct": 10,
"nov": 11,
"dez": 12,
"dec": 12
},
"ROTULOS_PDF": [
[
"conteudo que utilizara:",
"conteudo"
],
[
"cenario que utilizara:",
"cenario"
],
[
"data da solicitacao:",
"data_solicitacao"
],
[
"conteudo:",
"conteudo"
],
[
"cenario:",
"cenario"
],
[
"data de solicitacao:",
"data_solicitacao"
],
[
"data de necessidade:",
"data_necessidade"
],
[
"data da necessidade:",
"data_necessidade"
],
[
"codigo da solicitacao:",
"codigo"
],
[
"projeto ppm:",
"projeto_ppm"
],
[
"tarefa ppm:",
"tarefa_ppm"
],
[
"analista:",
"analista"
],
[
"local de entrega:",
"local_entrega"
],
[
"fornecedor:",
"fornecedor"
],
[
"observacoes da solicitacao:",
"observacoes"
],
[
"id da peca",
"_tabela"
]
],
"ROTULOS_CORPO": {
"conteudo": "conteudo",
"cenario": "cenario",
"analista": "analista",
"conteudo que utilizara": "conteudo",
"cenario que utilizara": "cenario",
"data da necessidade": "data_necessidade",
"data de necessidade": "data_necessidade",
"codigo da solicitacao": "codigo",
"projeto ppm": "projeto_ppm",
"local de entrega": "local_entrega"
},
"ID_PECA": {
"p": "PE[ÇC]A\\s*-?\\s*\\d{4,}",
"f": "i"
},
"DIM": "\\d+(?:[.,]\\d+)?\\s*[xX]\\s*\\d+(?:[.,]\\d+)?(?:\\s*[xX]\\s*\\d+(?:[.,]\\d+)?)?",
"LINHA": {
"p": "^(?P<antes>.*?)\\s*(?P<dim>\\d+(?:[.,]\\d+)?\\s*[xX]\\s*\\d+(?:[.,]\\d+)?(?:\\s*[xX]\\s*\\d+(?:[.,]\\d+)?)?)\\s+(?P<qtd>\\d+(?:[.,]\\d+)?)\\s+(?P<un>[A-Za-z]{1,5}\\.?)(?:\\s+(?P<resto>.*?))?\\s*(?:\\b(?P<esp>Sim|N[ãa]o)\\s+(?P<div>\\d+))?\\s*$",
"f": "s"
},
"SEM_MEDIDA": {
"p": "^(?P<antes>.*?)\\s+(?P<qtd>\\d+)\\s+(?P<un>PC|UN|UND|CJ|JG|M|M2)\\b(?:\\s+(?P<resto>.*?))?\\s*(?:\\b(?P<esp>Sim|N[ãa]o)\\s+(?P<div>\\d+))?\\s*$",
"f": "is"
},
"ORIGEM_SIGLA": {
"p": "^[A-Z0-9]{2,6}_[^_]+",
"f": ""
},
"AVISO_ANEXO": {
"p": "pecas contidas nesta solicitacao no anexo",
"f": ""
},
"IMAGEM": {
"p": "\\.(jpe?g|png|gif|webp|heic|bmp|tiff?)$",
"f": "i"
}
},
"previa": {
"MAX_ANEXO": 2097152,
"SERVICOS": [
"MONTAGEM",
"MOVIMENTAÇÃO",
"REFORMA",
"ANÁLISE",
"RECOLHIMENTO",
"DESCARTE",
"DESPRODUÇÃO"
],
"_PARA_SERVICO": [
[
"desprodu",
"DESPRODUÇÃO"
],
[
"descart",
"DESCARTE"
],
[
"recolh",
"RECOLHIMENTO"
],
[
"retorno",
"RECOLHIMENTO"
],
[
"devolu",
"RECOLHIMENTO"
],
[
"coleta",
"RECOLHIMENTO"
],
[
"reforma",
"REFORMA"
],
[
"analise",
"ANÁLISE"
],
[
"montagem",
"MONTAGEM"
],
[
"separa",
"MONTAGEM"
],
[
"estudio",
"MONTAGEM"
],
[
"moviment",
"MOVIMENTAÇÃO"
],
[
"armazen",
"MOVIMENTAÇÃO"
],
[
"localiza",
"MOVIMENTAÇÃO"
],
[
"emprest",
"MOVIMENTAÇÃO"
]
],
"_INVISIVEIS": {
"p": "[\\u200b-\\u200f\\u2060\\ufeff\\u00ad]",
"f": ""
}
}
};
