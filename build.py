import re,json,html
from PIL import Image
app=open('js/app.js').read()
F=json.loads(re.search(r'var fotos=(\[.*?\]);\n',app,re.S).group(1))
ZAP='5547989190499'
from urllib.parse import quote
def wa(t): return 'https://wa.me/%s?text=%s'%(ZAP,quote(t))
P={
'casamento':dict(t='Casamento',h='Fotografia e vídeo de casamento em Joinville',lead='Do making of ao último brinde, a gente registra o riso, o choro e os detalhes que passam rápido.',de='R$ 400',cats=['Casamento'],gt='Casamentos que a gente fotografou',
 tab=[('Com 2 fotógrafos',[('2 horas','R$ 400'),('4 horas','R$ 600'),('8 a 10 horas','R$ 1.200')]),('Com 1 fotógrafo',[('2 horas','R$ 300'),('4 horas','R$ 800'),('8 horas ou mais','R$ 1.300')])],
 faq=[('Quantos fotógrafos eu preciso?','Dois fotógrafos cobrem noiva e noivo ao mesmo tempo e pegam mais ângulos da cerimônia e da festa. Com um só, o valor das horas maiores é mais alto porque o trabalho é todo de uma pessoa.'),('Em quanto tempo recebo as fotos?','Em até 15 dias úteis, já editadas, por link do Drive.'),('E se a gente precisar mudar a data?','A gente remarca. O sinal de 50% garante a vaga e não é devolvido em caso de cancelamento.')]),
'xv':dict(t='XV anos',h='Fotografia e vídeo de XV anos em Joinville',lead='Uma festa que a debutante nunca vai esquecer, contada com foto e vídeo cheios de emoção.',de='R$ 400',cats=['Retrato'],pv=True,gt='Nosso estilo de retrato',gn='Em breve, fotos de XV aqui. Enquanto isso, veja o nosso jeito de fotografar pessoas.',
 tab=[('Com 2 fotógrafos, até 12 horas',[('2 horas','R$ 400'),('4 horas','R$ 600'),('8 a 12 horas','R$ 1.200')])],
 faq=[('O ensaio antes da festa está incluído?','O ensaio é um serviço à parte, a partir de R$ 300. Pergunte pelo WhatsApp que a gente monta um pacote.'),('Dá para ter vídeo também?','Dá. O vídeo é R$ 200 por hora de gravação, mais R$ 150 pela edição.'),('Em quanto tempo recebo as fotos?','Em até 15 dias úteis, já editadas.')]),
'retrato':dict(t='Retrato',h='Ensaio e retrato em Joinville',lead='Retrato sem pose forçada: gente de verdade, com a luz e o lugar que combinam com você.',de='R$ 300',cats=['Retrato'],gt='Retratos que a gente fez',
 tab=[('Ensaio',[('1 fotógrafo','R$ 300'),('2 fotógrafos','R$ 350')])],
 faq=[('Onde é feito o ensaio?','Onde você quiser: rua, parque, em casa ou estúdio. Transporte entra à parte, conforme o local.'),('Quantas fotos eu recebo?','A gente combina pelo WhatsApp. Todas as fotos entregues vão editadas.'),('Em quanto tempo recebo?','Em até 15 dias úteis.')]),
'eventos':dict(t='Eventos',h='Fotografia de eventos em Joinville',lead='Aniversário, formatura, jogo, evento de empresa: a gente cobre o que importa e entrega rápido.',de='R$ 300',cats=['Eventos'],gt='Eventos que a gente cobriu',
 tab=[('Com 2 fotógrafos',[('A cada 2 horas','R$ 300')])],
 faq=[('Como é cobrado?','R$ 300 a cada 2 horas de cobertura, com 2 fotógrafos. Hora extra: R$ 350.'),('Fazem esporte e comercial também?','Sim. O Texugo fotografa esporte e trabalhos comerciais. Chama no WhatsApp com os detalhes.'),('Em quanto tempo recebo?','Em até 15 dias úteis.')]),
'esporte':dict(t='Esporte',h='Fotografia e vídeo de esporte em Joinville',lead='Jogo, campeonato, corrida: a ação no segundo certo, com foto e vídeo para o atleta, o time e o clube.',de='R$ 300',cats=['Esportivo'],gt='Esporte que a gente cobriu',
 tab=[('Cobertura (como evento)',[('A cada 2 horas','R$ 300')])],
 faq=[('Como é cobrado?','Como evento: R$ 300 a cada 2 horas de cobertura. Hora extra: R$ 350. Transporte à parte.'),('Fazem arte para o atleta?','Fazemos. Cartaz, card de jogo e capa de rede social, R$ 45 cada arte.'),('Em quanto tempo recebo?','Em até 15 dias úteis. Para jogo ou campeonato, dá para combinar uma entrega rápida das melhores fotos.')]),
'video':dict(t='Vídeo e reels',h='Vídeo, filme e reels em Joinville',lead='Filme de casamento, clipe, reels, vídeo de evento e de marca. A gente grava, edita e entrega pronto para assistir e postar.',de='R$ 200 por hora',cats=[],gt='Um pedaço do nosso trabalho',vid=True,
 tab=[('Só vídeo',[('Gravação, por hora','R$ 200'),('Edição do vídeo','R$ 150')])],
 faq=[('Como o valor é calculado?','Gravação a R$ 200 por hora, mais R$ 150 pela edição. Exemplo: 2 horas gravando e editando saem por R$ 550.'),('Dá para ter foto e vídeo juntos?','Dá. Com os dois, um fotografa e o outro filma. Chama no WhatsApp que a gente monta o valor.'),('Fazem reels e vídeo para redes sociais?','Fazemos. Vídeo vertical, curto e editado para Instagram e TikTok, de pessoa, evento ou marca.'),('Em quanto tempo recebo?','Em até 15 dias úteis. Vídeo curto costuma sair antes: combinamos o prazo no orçamento.')]),
'artes':dict(t='Artes',h='Artes e design gráfico para atletas e marcas',lead='Cartaz de atleta, card de jogo, post e capa. Design com a cara de quem vai aparecer.',de='R$ 45',cats=[],files=['a/34.jpg','a/35.jpg','a/36.jpg','a/37.jpg','a/38.jpg'],gt='Artes que a gente fez',
 tab=[('Design gráfico',[('Cada arte','R$ 45')])],
 faq=[('O que eu preciso mandar?','Uma ou mais fotos, o nome e as informações que vão na arte. A gente cuida do resto.'),('Fazem pacote com várias artes?','Fazemos. Chama no WhatsApp com o que você precisa que a gente combina o valor.'),('Em quanto tempo fica pronto?','Combinamos no pedido. Costuma ser bem mais rápido que foto e vídeo.')]),
'negocios':dict(t='Negócios',h='Fotos e vídeos para marcas e negócios em Joinville',lead='Foto de produto, vídeo para redes sociais, cobertura de evento da empresa e artes. Imagem boa vende mais.',de='sob orçamento',cats=['Comercial'],gt='Trabalhos para marcas',
 tab=[('Foto e vídeo para marca',[('Foto, vídeo e edição','sob orçamento'),('Artes','R$ 45 cada')])],
 faq=[('Como é o valor?','Depende do que você precisa: quantas fotos, quantos vídeos, local e prazo. Conta a ideia pelo WhatsApp que a gente passa o orçamento.'),('Fazem vídeo para Instagram?','Fazemos. Reels e vídeos curtos, gravados e editados para redes sociais.'),('Atendem fora de Joinville?','Atendemos Joinville e região. Em outra cidade, o transporte entra à parte.')]),
}
ORDER=['casamento','xv','retrato','eventos','esporte','video','artes','negocios']
CAP={'casamento':['Antes de tudo virar festa.','O mundo inteiro cabe nesse instante.','Os detalhes que o tempo leva embora.','O buquê, a pérola, o cuidado.'],
'xv':['Sem pose forçada.','Gente de verdade.','O olhar diz o que a boca não fala.','A luz certa, o lugar certo.'],
'retrato':['Sem pose forçada.','Gente de verdade.','O olhar diz o que a boca não fala.','A luz certa, o lugar certo.','Cada rosto, uma história.'],
'eventos':['Quem vive o momento.','O instante que não volta.','Emoção de verdade.','Tudo no tempo certo.'],
'esporte':['A ação no segundo certo.','Suor, foco e vitória.','O jogo todo num quadro.','Quem entra pra ganhar.'],
'video':[],'artes':['Cada atleta, uma arte.','Design com a cara do time.','Do jogo para a rede.','Cartaz que chama olhar.','Feito sob medida.'],
'negocios':['Sua marca, bem vista.','Imagem que vende.','O trabalho de quem faz.','Detalhe que convence.']}
def esc(x): return html.escape(x,quote=True)
def imgs(cats,pv):
    out=[]
    for x in F:
        if x['c'] in cats and (not pv or not x.get('p')):
            if x['c'] in cats: out.append(x)
    return out
for k,d in P.items():
    ph=imgs(d['cats'],d.get('pv') or k in('casamento',))
    if k in('retrato','eventos','esporte','negocios'): ph=[x for x in F if x['c'] in d['cats']]
    if d.get('files'): ph=[dict(src=f,c='Arte') for f in d['files']]
    gal=''
    for x in ph:
        w,h=Image.open('../'+x['src']).size if False else Image.open('../'+x['src']).size
        cp=CAP[k][len(gal.split('<figure'))-1 if False else gal.count('<figure')%len(CAP[k])]
        gal+='<figure class="alb"><div class="mk"><img src="%s" width="%d" height="%d" loading="lazy" decoding="async" alt="%s por %s"></div><figcaption>%s</figcaption></figure>\n'%(x['src'],w,h,esc(x['c']+' em Joinville'),x.get('p','Pavão'),cp)
    cover=ph[0]['src'] if ph else 'a/09.jpg'
    sob=not re.search(r'\d',d['de'])
    delab='Sob orçamento' if sob else 'A partir de'
    deb='' if sob else '<b>%s</b>'%d['de']
    vid='<div class="vid-p"><video controls muted loop playsinline preload="metadata" poster="a/06.jpg" aria-label="Trecho de um casamento filmado pela Pavtex"><source src="a/07.mp4" type="video/mp4"></video></div>' if d.get('vid') else ''
    album=('<div class="album">\n'+gal+'</div>') if gal else ''
    tabs=''
    for ttl,rows in d['tab']:
        tabs+='<h3 style="margin:18px 0 6px">%s</h3><ul class="lst">%s</ul>'%(esc(ttl),''.join('<li><span>%s</span><b>%s</b></li>'%(a,b) for a,b in rows))
    faq=''.join('<details><summary>%s</summary><p>%s</p></details>'%(esc(q),esc(a)) for q,a in d['faq'])
    msg=wa('Oi! Vi o site e quero um orçamento de %s.\nData: \nCidade: \nLocal: '%d['t'].lower())
    others=''.join('<a href="%s.html">%s</a>'%(o,P[o]['t']) for o in ORDER if o!=k)
    url='https://pavtex.com.br/%s.html'%k
    ld=json.dumps({"@context":"https://schema.org","@type":"Service","name":d['h'],"provider":{"@type":"PhotographyBusiness","name":"Pavtex Fotografia e Filmes","url":"https://pavtex.com.br/","telephone":"+55 47 98919-0499"},"areaServed":{"@type":"City","name":"Joinville"},**({"offers":{"@type":"Offer","priceCurrency":"BRL","price":re.sub(r'\D','',d['de']),"description":"A partir de "+d['de']}} if re.search(r'\d',d['de']) else {})},ensure_ascii=False)
    desc=('%s. A partir de %s, com edição incluída e entrega em até 15 dias úteis. Pavtex Fotografia e Filmes.'%(d['h'],d['de'])) if not sob else ('%s. Orçamento sob medida, com edição incluída. Pavtex Fotografia e Filmes.'%d['h'])
    note=('<p class="nota">%s</p>'%esc(d['gn'])) if d.get('gn') else ''
    page=f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(d['h'])} | Pavtex</title>
<meta name="description" content="{esc(desc)}">
<meta name="theme-color" content="#0a0a0a">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:title" content="{esc(d['h'])} | Pavtex"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="https://pavtex.com.br/preview.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@400;500;600&family=Jost:wght@300;400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/style.css">
<script type="application/ld+json">{ld}</script>
</head>
<body>
<div class="svp">
<nav aria-label="Principal"><a class="marca" href="index.html" aria-label="Início"></a><button id="tema" type="button" aria-label="Mudar entre fundo claro e escuro" title="Claro / escuro"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg></button><a class="back" href="index.html#servicos">&larr; Todos os serviços</a></nav>
<header class="svh"><div><span class="de">{delab}{deb}</span></div><h1>{esc(d['t'])}</h1><p class="lead">{esc(d['lead'])}</p>
<div><a class="btn" href="{msg}" target="_blank" rel="noopener">Pedir orçamento</a><a class="btn alt" href="index.html#agendar">Reservar uma data</a></div></header>
<section><h2>{esc(d['gt'])}</h2>{note}{vid}{album}</section>
<section><h2>Valores</h2><p class="sub">Edição incluída. Transporte à parte, de acordo com o local. Hora extra: R$ 350.</p>{tabs}<p class="nota">Pagamento por Pix, cartão em até 12x ou débito. Sinal de 50% para garantir a data. Quer vídeo também? Gravação R$ 200 por hora e edição R$ 150.</p></section>
<section><h2>Dúvidas</h2><div id="faq">{faq}</div></section>
<section><h2>Vamos conversar?</h2><p class="sub">Conta a data e a cidade e a gente responde com o valor certinho.</p><a class="btn" href="{msg}" target="_blank" rel="noopener">Pedir orçamento no WhatsApp</a>
<div class="other"><span class="sub" style="margin:0;align-self:center">Outros serviços:</span>{others}</div></section>
<div class="fimsel"><i></i><span>Hoje a protagonista é você.</span></div>
</div>
<footer><div class="wrap">Pavtex Fotografia e Filmes · Pavão e Texugo<br>Joinville e região<br><a class="igf" href="https://instagram.com/pavtex.foto" target="_blank" rel="noopener">@pavtex.foto</a><br><a class="igf" href="privacidade.html">Política de privacidade</a></div></footer>
<a class="wa wa-ico" href="{msg}" target="_blank" rel="noopener" aria-label="Pedir orçamento pelo WhatsApp"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15s-.77.97-.94 1.16c-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37s-1.04 1.02-1.04 2.48 1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.7.3 1.26.49 1.7.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg><span>Pedir orçamento</span></a>
<script src="js/config.js"></script>
<script src="js/visitas.js"></script>
<script src="js/tema.js"></script>
</body>
</html>'''
    open(k+'.html','w').write(page)
open('sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('<url><loc>https://pavtex.com.br/%s</loc></url>\n'%u for u in ['']+[k+'.html' for k in ORDER]+['privacidade.html'])+'</urlset>\n')
open('robots.txt','w').write('User-agent: *\nAllow: /\nSitemap: https://pavtex.com.br/sitemap.xml\n')

# ---- página de privacidade
priv='''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Política de privacidade | Pavtex</title>
<meta name="description" content="Como a Pavtex Fotografia e Filmes usa os seus dados.">
<meta name="theme-color" content="#0a0a0a">
<link rel="canonical" href="https://pavtex.com.br/privacidade.html">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@400;500;600&family=Jost:wght@300;400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/style.css">
</head>
<body>
<div class="svp">
<nav aria-label="Principal"><a class="marca" href="index.html" aria-label="Início"></a><button id="tema" type="button" aria-label="Mudar entre fundo claro e escuro" title="Claro / escuro"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg></button><a class="back" href="index.html">&larr; Voltar ao site</a></nav>
<header class="svh"><h1>Privacidade</h1><p class="lead">Aqui está, de forma simples, o que a gente faz com os seus dados.</p></header>
<section class="legal">
<h2>Quem somos</h2><p>Pavtex Fotografia e Filmes, de Joinville (SC). Contato pelo WhatsApp (47) 98919-0499 ou pelo Instagram @pavtex.foto.</p>
<h2>Quais dados a gente guarda</h2><ul><li>Ao pedir uma reserva: nome, e-mail, tipo de evento, data, hora, local e número de convidados.</li><li>Ao entregar as fotos: seu nome, o link da pasta e o código de acesso.</li><li>Visitas ao site: só uma contagem por página, origem do acesso e dia. Não usamos cookies, não identificamos você e respeitamos o sinal &ldquo;não rastrear&rdquo; do navegador.</li></ul>
<h2>Para que usamos</h2><p>Só para responder o seu pedido, confirmar a data, lembrar do evento, entregar as suas fotos e, se você quiser, pedir a sua opinião depois. Não vendemos nem compartilhamos os seus dados com ninguém para fins de propaganda.</p>
<h2>Onde ficam guardados</h2><p>Em planilhas e e-mails da conta Google da Pavtex, que funcionam como operador desses dados. As fotos entregues ficam em pastas do Google Drive, acessíveis só por quem tem o link ou o código.</p>
<h2>Por quanto tempo</h2><p>Pelo tempo necessário para prestar o serviço e cumprir obrigações legais e fiscais. Códigos de acesso às fotos valem por 60 dias. Pedidos que não viram serviço podem ser apagados quando você pedir.</p>
<h2>Os seus direitos</h2><p>Você pode pedir para ver, corrigir ou apagar os seus dados a qualquer momento, e retirar o consentimento para avisos e pedidos de avaliação. É só chamar no WhatsApp que a gente resolve.</p>
<h2>Fotos e uso de imagem</h2><p>As fotos do seu evento são suas. A gente só publica no site ou nas redes com a sua autorização.</p>
<p class="nota">Última atualização: dezembro de 2026.</p>
</section>
</div>
<footer><div class="wrap">Pavtex Fotografia e Filmes · Joinville e região<br><a class="igf" href="https://instagram.com/pavtex.foto" target="_blank" rel="noopener">@pavtex.foto</a></div></footer>
<script src="js/config.js"></script>
<script src="js/visitas.js"></script>
<script src="js/tema.js"></script>
</body>
</html>'''
open('privacidade.html','w').write(priv)
