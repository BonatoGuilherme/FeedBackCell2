-- Dados de exemplo para desenvolvimento. NÃO rode em produção.
-- Uso (stack docker rodando):
--   docker exec -i feedbackcellnextjs-mysql-1 sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' < scripts/seed-dev.sql
-- Pode rodar de novo: recria os celulares/comentários dos usuários *@seed.local.
-- Senha de todos os usuários do seed: Seed@2026

SET NAMES utf8mb4;
SET @senha = '$2b$10$dGMq6NCT.mVfxkvTG0mrjOE8y8JR6igpiznvvUdcCh3CEMd2Fy2Vu';

INSERT IGNORE INTO Usuarios (Nome, Email, Senha) VALUES
  ('Ana Beatriz Souza',  'ana.souza@seed.local',     @senha),
  ('Carlos Henrique Lima', 'carlos.lima@seed.local', @senha),
  ('Mariana Oliveira',   'mariana.oliveira@seed.local', @senha),
  ('Rafael Costa',       'rafael.costa@seed.local',  @senha),
  ('Juliana Ferreira',   'juliana.ferreira@seed.local', @senha),
  ('Pedro Almeida',      'pedro.almeida@seed.local', @senha),
  ('Larissa Martins',    'larissa.martins@seed.local', @senha),
  ('Thiago Rocha',       'thiago.rocha@seed.local',  @senha);

SET @ana      = (SELECT idusuario FROM Usuarios WHERE Email = 'ana.souza@seed.local');
SET @carlos   = (SELECT idusuario FROM Usuarios WHERE Email = 'carlos.lima@seed.local');
SET @mariana  = (SELECT idusuario FROM Usuarios WHERE Email = 'mariana.oliveira@seed.local');
SET @rafael   = (SELECT idusuario FROM Usuarios WHERE Email = 'rafael.costa@seed.local');
SET @juliana  = (SELECT idusuario FROM Usuarios WHERE Email = 'juliana.ferreira@seed.local');
SET @pedro    = (SELECT idusuario FROM Usuarios WHERE Email = 'pedro.almeida@seed.local');
SET @larissa  = (SELECT idusuario FROM Usuarios WHERE Email = 'larissa.martins@seed.local');
SET @thiago   = (SELECT idusuario FROM Usuarios WHERE Email = 'thiago.rocha@seed.local');

-- Idempotência: comentários e imagens caem junto (ON DELETE CASCADE).
DELETE FROM Comentarios WHERE idusuario IN (@ana, @carlos, @mariana, @rafael, @juliana, @pedro, @larissa, @thiago);
DELETE FROM Celulares   WHERE idusuario IN (@ana, @carlos, @mariana, @rafael, @juliana, @pedro, @larissa, @thiago);

INSERT INTO Celulares (idusuario, Marca, Modelo, Preco, Descricao, Especificacoes, `Like`, Deslike, dataCriacao) VALUES
(@ana, 'Apple', 'iPhone 15 Pro', 7299.00,
 'Uso há 8 meses. A câmera é absurda à noite e o titânio deixou ele bem mais leve que o 14 Pro.',
 JSON_OBJECT('nome','iPhone 15 Pro','fabricante','Apple','lancamento','22/09/2023','tela','6,1 polegadas, 1179 x 2556 px',
   'hardware','8 GB de RAM, Apple A17 Pro','armazenamento','128 GB, 256 GB, 512 GB, 1 TB','camera','48 MP','bateria','3274 mAh',
   'peso','187 g','espessura','8,3 mm','cores','Titânio Natural, Titânio Azul, Titânio Branco, Titânio Preto'),
 42, 3, NOW() - INTERVAL 30 DAY),
(@carlos, 'Samsung', 'Galaxy S23 Ultra', 5899.90,
 'A S Pen faz diferença no trabalho. Zoom de 10x é útil de verdade, não é só marketing.',
 JSON_OBJECT('nome','Galaxy S23 Ultra','fabricante','Samsung','lancamento','17/02/2023','tela','6,8 polegadas, 1440 x 3088 px',
   'hardware','8/12 GB de RAM, Snapdragon 8 Gen 2','armazenamento','256 GB, 512 GB, 1 TB','camera','200 MP','bateria','5000 mAh',
   'peso','234 g','espessura','8,9 mm','cores','Phantom Black, Cream, Green, Lavender'),
 37, 5, NOW() - INTERVAL 28 DAY),
(@mariana, 'Xiaomi', 'Redmi Note 13 Pro', 1899.00,
 'Melhor custo-benefício que já tive. Carrega de 0 a 100% em pouco mais de 40 minutos.',
 JSON_OBJECT('nome','Redmi Note 13 Pro','fabricante','Xiaomi','lancamento','15/01/2024','tela','6,67 polegadas, 1220 x 2712 px',
   'hardware','8/12 GB de RAM, Snapdragon 7s Gen 2','armazenamento','128 GB, 256 GB, 512 GB','camera','200 MP','bateria','5100 mAh',
   'peso','187 g','espessura','8 mm','cores','Midnight Black, Forest Green, Lavender Purple'),
 51, 4, NOW() - INTERVAL 26 DAY),
(@rafael, 'Motorola', 'Edge 40', 2299.00,
 'Tela curva linda e Android quase puro. A bateria segura um dia inteiro sem sustos.',
 JSON_OBJECT('nome','Edge 40','fabricante','Motorola','lancamento','04/05/2023','tela','6,55 polegadas, 1080 x 2400 px',
   'hardware','8 GB de RAM, MediaTek Dimensity 8020','armazenamento','256 GB','camera','50 MP','bateria','4400 mAh',
   'peso','167 g','espessura','7,6 mm','cores','Eclipse Black, Nebula Green, Lunar Blue'),
 23, 6, NOW() - INTERVAL 25 DAY),
(@juliana, 'Google', 'Pixel 8', 4199.00,
 'Trouxe dos EUA. As fotos saem prontas, sem precisar editar nada. Sete anos de atualização é ótimo.',
 JSON_OBJECT('nome','Pixel 8','fabricante','Google','lancamento','12/10/2023','tela','6,2 polegadas, 1080 x 2400 px',
   'hardware','8 GB de RAM, Google Tensor G3','armazenamento','128 GB, 256 GB','camera','50 MP','bateria','4575 mAh',
   'peso','187 g','espessura','8,9 mm','cores','Obsidian, Hazel, Rose, Mint'),
 29, 2, NOW() - INTERVAL 23 DAY),
(@pedro, 'Samsung', 'Galaxy A54 5G', 1699.00,
 'Bom intermediário, resistente à água. Às vezes engasga com muitos apps abertos.',
 JSON_OBJECT('nome','Galaxy A54 5G','fabricante','Samsung','lancamento','24/03/2023','tela','6,4 polegadas, 1080 x 2340 px',
   'hardware','6/8 GB de RAM, Exynos 1380','armazenamento','128 GB, 256 GB','camera','50 MP','bateria','5000 mAh',
   'peso','202 g','espessura','8,2 mm','cores','Awesome Graphite, Awesome White, Awesome Violet, Awesome Lime'),
 18, 9, NOW() - INTERVAL 21 DAY),
(@larissa, 'Apple', 'iPhone 13', 3299.00,
 'Ainda dá conta de tudo em 2026. A bateria caiu para 84%, mas segura bem o dia.',
 JSON_OBJECT('nome','iPhone 13','fabricante','Apple','lancamento','24/09/2021','tela','6,1 polegadas, 1170 x 2532 px',
   'hardware','4 GB de RAM, Apple A15 Bionic','armazenamento','128 GB, 256 GB, 512 GB','camera','12 MP','bateria','3240 mAh',
   'peso','174 g','espessura','7,65 mm','cores','Meia-noite, Estelar, Azul, Rosa, Verde, (PRODUCT)RED'),
 33, 4, NOW() - INTERVAL 20 DAY),
(@thiago, 'Asus', 'ROG Phone 8', 6499.00,
 'Para jogos não tem igual: 165 Hz, gatilhos laterais e não esquenta nem em partidas longas.',
 JSON_OBJECT('nome','ROG Phone 8','fabricante','Asus','lancamento','16/01/2024','tela','6,78 polegadas, 1080 x 2400 px',
   'hardware','12/16 GB de RAM, Snapdragon 8 Gen 3','armazenamento','256 GB, 512 GB','camera','50 MP','bateria','5500 mAh',
   'peso','225 g','espessura','8,9 mm','cores','Phantom Black, Rebel Grey'),
 27, 3, NOW() - INTERVAL 18 DAY),
(@ana, 'Samsung', 'Galaxy Z Flip5', 4999.00,
 'Lindo e prático, a tela externa grande resolve quase tudo. Só tenho medo da dobra com o tempo.',
 JSON_OBJECT('nome','Galaxy Z Flip5','fabricante','Samsung','lancamento','11/08/2023','tela','6,7 polegadas, 1080 x 2640 px',
   'hardware','8 GB de RAM, Snapdragon 8 Gen 2','armazenamento','256 GB, 512 GB','camera','12 MP','bateria','3700 mAh',
   'peso','187 g','espessura','6,9 mm','cores','Mint, Graphite, Cream, Lavender'),
 21, 11, NOW() - INTERVAL 16 DAY),
(@carlos, 'Xiaomi', '13T Pro', 4299.00,
 'Lentes Leica e carregamento de 120 W. O software da Xiaomi ainda tem muita propaganda.',
 JSON_OBJECT('nome','13T Pro','fabricante','Xiaomi','lancamento','26/09/2023','tela','6,67 polegadas, 1220 x 2712 px',
   'hardware','12/16 GB de RAM, MediaTek Dimensity 9200+','armazenamento','256 GB, 512 GB, 1 TB','camera','50 MP','bateria','5000 mAh',
   'peso','200 g','espessura','8,5 mm','cores','Alpine Blue, Meadow Green, Black'),
 19, 7, NOW() - INTERVAL 15 DAY),
(@mariana, 'Motorola', 'Moto G84 5G', 1399.00,
 'Comprei para minha mãe. Tela pOLED bonita e som estéreo alto. Câmera só ok.',
 JSON_OBJECT('nome','Moto G84 5G','fabricante','Motorola','lancamento','01/09/2023','tela','6,55 polegadas, 1080 x 2400 px',
   'hardware','8/12 GB de RAM, Snapdragon 695','armazenamento','256 GB','camera','50 MP','bateria','5000 mAh',
   'peso','167 g','espessura','7,6 mm','cores','Midnight Blue, Marshmallow Blue, Viva Magenta'),
 14, 5, NOW() - INTERVAL 13 DAY),
(@rafael, 'OnePlus', '12', 5199.00,
 'Fluidez impressionante e carrega em 25 minutos. Pena que a assistência no Brasil é difícil.',
 JSON_OBJECT('nome','OnePlus 12','fabricante','OnePlus','lancamento','23/01/2024','tela','6,82 polegadas, 1440 x 3168 px',
   'hardware','12/16 GB de RAM, Snapdragon 8 Gen 3','armazenamento','256 GB, 512 GB','camera','50 MP','bateria','5400 mAh',
   'peso','220 g','espessura','9,2 mm','cores','Silky Black, Flowy Emerald'),
 16, 2, NOW() - INTERVAL 11 DAY),
(@juliana, 'Apple', 'iPhone 15', 5299.00,
 'Finalmente USB-C! A Dynamic Island é mais útil do que eu esperava.',
 JSON_OBJECT('nome','iPhone 15','fabricante','Apple','lancamento','22/09/2023','tela','6,1 polegadas, 1179 x 2556 px',
   'hardware','6 GB de RAM, Apple A16 Bionic','armazenamento','128 GB, 256 GB, 512 GB','camera','48 MP','bateria','3349 mAh',
   'peso','171 g','espessura','7,8 mm','cores','Preto, Azul, Verde, Amarelo, Rosa'),
 31, 6, NOW() - INTERVAL 10 DAY),
(@pedro, 'Realme', '11 Pro+', 2499.00,
 'Design de couro vegano chama atenção. A câmera de 200 MP é boa de dia, à noite nem tanto.',
 JSON_OBJECT('nome','11 Pro+','fabricante','Realme','lancamento','08/06/2023','tela','6,7 polegadas, 1080 x 2412 px',
   'hardware','8/12 GB de RAM, MediaTek Dimensity 7050','armazenamento','256 GB, 512 GB','camera','200 MP','bateria','5000 mAh',
   'peso','183 g','espessura','8,2 mm','cores','Sunrise Beige, Oasis Green, Astral Black'),
 11, 4, NOW() - INTERVAL 8 DAY),
(@larissa, 'Samsung', 'Galaxy S24 Ultra', 8499.00,
 'Os recursos de IA para traduzir ligações salvaram minha viagem. Caro, mas é o mais completo.',
 JSON_OBJECT('nome','Galaxy S24 Ultra','fabricante','Samsung','lancamento','31/01/2024','tela','6,8 polegadas, 1440 x 3120 px',
   'hardware','12 GB de RAM, Snapdragon 8 Gen 3','armazenamento','256 GB, 512 GB, 1 TB','camera','200 MP','bateria','5000 mAh',
   'peso','232 g','espessura','8,6 mm','cores','Titanium Black, Titanium Gray, Titanium Violet, Titanium Yellow'),
 45, 7, NOW() - INTERVAL 6 DAY),
(@thiago, 'Xiaomi', 'Poco X6 Pro', 1999.00,
 'Desempenho de topo de linha pelo preço de intermediário. Ótimo para jogar.',
 JSON_OBJECT('nome','Poco X6 Pro','fabricante','Xiaomi','lancamento','11/01/2024','tela','6,67 polegadas, 1220 x 2712 px',
   'hardware','8/12 GB de RAM, MediaTek Dimensity 8300 Ultra','armazenamento','256 GB, 512 GB','camera','64 MP','bateria','5000 mAh',
   'peso','186 g','espessura','8,3 mm','cores','Black, Grey, Yellow'),
 38, 3, NOW() - INTERVAL 4 DAY),
(@ana, 'Google', 'Pixel 7a', 2199.00,
 'Pequeno, compacto e com a câmera do Pixel. Esquenta um pouco ao gravar vídeo em 4K.',
 JSON_OBJECT('nome','Pixel 7a','fabricante','Google','lancamento','10/05/2023','tela','6,1 polegadas, 1080 x 2400 px',
   'hardware','8 GB de RAM, Google Tensor G2','armazenamento','128 GB','camera','64 MP','bateria','4385 mAh',
   'peso','193,5 g','espessura','9 mm','cores','Charcoal, Snow, Sea, Coral'),
 12, 3, NOW() - INTERVAL 2 DAY),
(@carlos, 'Motorola', 'Razr 40 Ultra', 4599.00,
 'O dobrável mais bonito que já vi. A tela externa enorme roda qualquer app.',
 JSON_OBJECT('nome','Razr 40 Ultra','fabricante','Motorola','lancamento','01/06/2023','tela','6,9 polegadas, 1080 x 2640 px',
   'hardware','8 GB de RAM, Snapdragon 8+ Gen 1','armazenamento','256 GB, 512 GB','camera','12 MP','bateria','3800 mAh',
   'peso','188,5 g','espessura','7 mm','cores','Infinite Black, Glacier Blue, Viva Magenta'),
 9, 2, NOW() - INTERVAL 1 DAY);

-- Comentários: (autor, marca, modelo, texto, dias atrás)
INSERT INTO Comentarios (idusuario, idcelular, texto, dataCriacao)
SELECT u.idusuario, c.idcelular, t.texto, NOW() - INTERVAL t.dias DAY - INTERVAL t.horas HOUR
FROM (
  SELECT 'carlos.lima@seed.local' email, 'iPhone 15 Pro' modelo, 'Concordo sobre o peso, o 14 Pro cansava a mão.' texto, 29 dias, 3 horas UNION ALL
  SELECT 'juliana.ferreira@seed.local', 'iPhone 15 Pro', 'Como está a bateria depois desses meses?', 27, 5 UNION ALL
  SELECT 'ana.souza@seed.local', 'iPhone 15 Pro', 'Juliana, está em 96% de saúde. Chego no fim do dia com uns 20%.', 27, 1 UNION ALL
  SELECT 'thiago.rocha@seed.local', 'iPhone 15 Pro', 'Pena que esquenta bastante em jogos pesados.', 20, 2 UNION ALL
  SELECT 'mariana.oliveira@seed.local', 'Galaxy S23 Ultra', 'Ainda vale a pena comprar ou é melhor esperar baixar o S24?', 26, 4 UNION ALL
  SELECT 'carlos.lima@seed.local', 'Galaxy S23 Ultra', 'Mariana, com o preço atual o S23 Ultra compensa muito.', 26, 1 UNION ALL
  SELECT 'pedro.almeida@seed.local', 'Galaxy S23 Ultra', 'Muito grande pra mim, mas a câmera é sensacional.', 22, 6 UNION ALL
  SELECT 'rafael.costa@seed.local', 'Redmi Note 13 Pro', 'Tenho o mesmo e concordo, pelo preço é imbatível.', 25, 2 UNION ALL
  SELECT 'larissa.martins@seed.local', 'Redmi Note 13 Pro', 'Ele tem NFC? Uso muito para pagar por aproximação.', 24, 7 UNION ALL
  SELECT 'mariana.oliveira@seed.local', 'Redmi Note 13 Pro', 'Tem sim, Larissa! Funciona certinho com o Google Wallet.', 24, 3 UNION ALL
  SELECT 'ana.souza@seed.local', 'Redmi Note 13 Pro', 'Os anúncios na MIUI me irritam, mas dá pra desativar.', 19, 4 UNION ALL
  SELECT 'juliana.ferreira@seed.local', 'Edge 40', 'Achei a tela curva linda, mas a película é difícil de achar.', 24, 2 UNION ALL
  SELECT 'thiago.rocha@seed.local', 'Edge 40', 'A Motorola demora muito pra mandar atualização.', 21, 8 UNION ALL
  SELECT 'carlos.lima@seed.local', 'Pixel 8', 'As fotos do Pixel têm um contraste que nenhum outro tem.', 22, 3 UNION ALL
  SELECT 'pedro.almeida@seed.local', 'Pixel 8', 'O 5G funciona aqui no Brasil?', 21, 5 UNION ALL
  SELECT 'juliana.ferreira@seed.local', 'Pixel 8', 'Funciona nas principais operadoras, Pedro. Só a banda n28 que não.', 21, 2 UNION ALL
  SELECT 'larissa.martins@seed.local', 'Galaxy A54 5G', 'Meu travava também, melhorou depois da One UI 6.', 19, 3 UNION ALL
  SELECT 'rafael.costa@seed.local', 'Galaxy A54 5G', 'Para o dia a dia atende bem. Só não espere desempenho de topo.', 17, 6 UNION ALL
  SELECT 'ana.souza@seed.local', 'iPhone 13', 'Meu 13 também segue firme, não vejo motivo para trocar.', 19, 2 UNION ALL
  SELECT 'thiago.rocha@seed.local', 'iPhone 13', 'Troca a bateria na Apple que ele fica novo.', 15, 4 UNION ALL
  SELECT 'pedro.almeida@seed.local', 'ROG Phone 8', 'Ele aguenta Genshin no máximo sem cair os FPS?', 17, 3 UNION ALL
  SELECT 'thiago.rocha@seed.local', 'ROG Phone 8', 'Aguenta sim, Pedro, 60 FPS cravados por mais de uma hora.', 17, 1 UNION ALL
  SELECT 'mariana.oliveira@seed.local', 'ROG Phone 8', 'Caro demais para quem não joga no celular.', 12, 5 UNION ALL
  SELECT 'larissa.martins@seed.local', 'Galaxy Z Flip5', 'Uso o Flip 4 há dois anos e a dobra continua igual.', 15, 2 UNION ALL
  SELECT 'carlos.lima@seed.local', 'Galaxy Z Flip5', 'Bateria é o ponto fraco, chega no fim do dia no limite.', 14, 6 UNION ALL
  SELECT 'juliana.ferreira@seed.local', '13T Pro', 'O carregamento de 120 W é viciante, não consigo mais voltar.', 14, 3 UNION ALL
  SELECT 'rafael.costa@seed.local', '13T Pro', 'Dá para remover boa parte dos apps de fábrica.', 12, 7 UNION ALL
  SELECT 'ana.souza@seed.local', 'Moto G84 5G', 'Ótima escolha para os pais, interface bem simples.', 12, 4 UNION ALL
  SELECT 'pedro.almeida@seed.local', 'Moto G84 5G', 'Esse Viva Magenta é muito bonito pessoalmente.', 9, 2 UNION ALL
  SELECT 'carlos.lima@seed.local', '12', 'Usei um OnePlus por anos, o OxygenOS é muito leve.', 10, 3 UNION ALL
  SELECT 'larissa.martins@seed.local', '12', 'Onde você comprou? Aqui só encontro importado.', 9, 6 UNION ALL
  SELECT 'rafael.costa@seed.local', '12', 'Larissa, comprei importado mesmo, chegou em 15 dias.', 9, 2 UNION ALL
  SELECT 'thiago.rocha@seed.local', 'iPhone 15', 'A tela de 60 Hz em 2023 ainda me incomoda.', 9, 5 UNION ALL
  SELECT 'mariana.oliveira@seed.local', 'iPhone 15', 'A câmera de 48 MP foi um salto grande em relação ao 14.', 7, 3 UNION ALL
  SELECT 'juliana.ferreira@seed.local', '11 Pro+', 'O acabamento em couro sai com o tempo?', 7, 4 UNION ALL
  SELECT 'pedro.almeida@seed.local', '11 Pro+', 'Depois de quatro meses ainda está perfeito, Juliana.', 6, 8 UNION ALL
  SELECT 'ana.souza@seed.local', 'Galaxy S24 Ultra', 'A tela antirreflexo é a melhor coisa desse aparelho.', 5, 3 UNION ALL
  SELECT 'carlos.lima@seed.local', 'Galaxy S24 Ultra', 'Vale a troca vindo do S23 Ultra?', 5, 1 UNION ALL
  SELECT 'larissa.martins@seed.local', 'Galaxy S24 Ultra', 'Carlos, sinceramente não. As diferenças são pequenas.', 4, 9 UNION ALL
  SELECT 'rafael.costa@seed.local', 'Poco X6 Pro', 'Melhor compra do ano para quem quer desempenho.', 3, 5 UNION ALL
  SELECT 'mariana.oliveira@seed.local', 'Poco X6 Pro', 'A câmera deixa um pouco a desejar, mas pelo preço tudo bem.', 2, 7 UNION ALL
  SELECT 'juliana.ferreira@seed.local', 'Pixel 7a', 'O meu também esquenta, acho que é coisa do Tensor G2.', 1, 6 UNION ALL
  SELECT 'larissa.martins@seed.local', 'Razr 40 Ultra', 'Que lindo! Como está a resistência da tela interna?', 0, 5 UNION ALL
  SELECT 'carlos.lima@seed.local', 'Razr 40 Ultra', 'Até agora sem nenhum risco, Larissa.', 0, 2
) t
JOIN Usuarios u ON u.Email = t.email
JOIN Celulares c ON c.Modelo = t.modelo
  AND c.idusuario IN (@ana, @carlos, @mariana, @rafael, @juliana, @pedro, @larissa, @thiago);

SELECT (SELECT COUNT(*) FROM Usuarios) usuarios, (SELECT COUNT(*) FROM Celulares) celulares,
       (SELECT COUNT(*) FROM Comentarios) comentarios;
