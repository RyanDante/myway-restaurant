/**
 * Prepared descriptions, English then French, by dish ID. They show only while a dish has no
 * description of its own: anything typed in the admin page replaces them.
 *
 * They say what the dish's name says and what such a dish is generally made of. Where the recipe is the
 * restaurant's own, they send people to the team instead of guessing.
 */
export const DISH_DESCRIPTIONS: Record<string, [en: string, fr: string]> = {
  // Beef, pork and lamb
  "beef-2": [
    "A large bone-in tomahawk steak grilled live, made for a group to share.",
    "Un grand tomahawk avec son os, grillé en direct, à partager en groupe.",
  ],
  "beef-3": [
    "Thick pork steak cut from the ham, cooked through and full of flavour.",
    "Épaisse tranche de noix de porc, bien cuite et pleine de saveur.",
  ],
  "beef-4": ["Tender seasoned meatballs, cooked until golden.", "Boulettes de viande tendres et assaisonnées, bien dorées."],
  "beef-5": ["Seasoned lamb chops, grilled on the bone.", "Côtelettes d’agneau assaisonnées et grillées avec l’os."],
  "beef-6": ["A tender cut of beef fillet, cooked the way you like it.", "Un filet de bœuf tendre, cuit selon votre goût."],

  // Beers
  "beers-1": ["Light Mexican lager, served cold.", "Bière blonde mexicaine légère, servie fraîche."],
  "beers-2": ["Served cold, by the bottle.", "Servie fraîche, en bouteille."],
  "beers-3": ["Lemon-flavoured vodka drink, served ice cold.", "Boisson à la vodka et au citron, servie glacée."],
  "beers-4": ["Dark, roasted stout in a small bottle.", "Bière brune torréfiée, en petite bouteille."],
  "beers-5": ["French wheat beer with red berries, light and fruity.", "Bière blanche française aux fruits rouges, légère et fruitée."],
  "beers-6": ["Bottled beer, served cold.", "Bière en bouteille, servie fraîche."],
  "beers-7": ["Classic Dutch lager, served cold.", "La célèbre blonde néerlandaise, servie fraîche."],

  // Burgers
  "burger-1": ["Two patties in a soft bun, for a bigger appetite.", "Deux steaks dans un pain moelleux, pour les grandes faims."],
  "burger-2": ["Our simple burger: one patty in a soft bun.", "Notre burger tout simple : un steak dans un pain moelleux."],
  "burger-3": ["Cheeseburger topped with an egg.", "Cheeseburger garni d’un œuf."],
  "burger-4": ["Two patties and melted cheese in a soft bun.", "Deux steaks et du fromage fondu dans un pain moelleux."],
  "burger-5": ["Chicken and melted cheese in a soft bun.", "Poulet et fromage fondu dans un pain moelleux."],
  "burger-6": ["A burger with melted cheese in a soft bun.", "Un burger au fromage fondu dans un pain moelleux."],

  // Chicken
  "chicken-1": ["Chicken breast cut into pieces, seasoned and cooked.", "Blanc de poulet coupé en morceaux, assaisonné et cuit."],
  "chicken-2": [
    "A Cameroonian favourite: a quarter chicken simmered with fried ripe plantains and vegetables.",
    "Un grand classique camerounais : un quart de poulet mijoté avec des plantains mûrs frits et des légumes.",
  ],
  "chicken-5": ["A quarter chicken, marinated and grilled.", "Un quart de poulet, mariné et grillé."],
  "chicken-6": [
    "Half a chicken simmered with fried ripe plantains and vegetables. Good for two.",
    "Un demi-poulet mijoté avec des plantains mûrs frits et des légumes. Idéal pour deux.",
  ],
  "chicken-7": [
    "A whole chicken simmered with fried ripe plantains and vegetables, for the table to share.",
    "Un poulet entier mijoté avec des plantains mûrs frits et des légumes, à partager.",
  ],

  // Cocktails and shakes
  "cocktails-shakes-1": [
    "Our own cocktail, named after Mount Fako, the volcano above Buea.",
    "Notre création, qui porte le nom du mont Fako, le volcan qui domine Buea.",
  ],
  "cocktails-shakes-2": ["A MyWay house cocktail. Ask the bar what goes in it.", "Un cocktail maison MyWay. Demandez sa composition au bar."],
  "cocktails-shakes-3": ["A pink cocktail, smooth and lightly sweet.", "Un cocktail rose, doux et légèrement sucré."],
  "cocktails-shakes-4": [
    "A strong mix of white spirits with lemon and cola. There is no tea in it.",
    "Un mélange corsé d’alcools blancs, de citron et de cola. Sans thé, malgré son nom.",
  ],
  "cocktails-shakes-5": ["Vodka, blue curaçao and lemon: bright blue and refreshing.", "Vodka, curaçao bleu et citron : bleu vif et rafraîchissant."],
  "cocktails-shakes-6": ["Fresh, sweet and sharp, served cold.", "Fraîche, sucrée et acidulée, servie bien froide."],
  "cocktails-shakes-7": ["A green MyWay house cocktail. Ask the bar what goes in it.", "Un cocktail maison MyWay tout vert. Demandez sa composition au bar."],
  "cocktails-shakes-8": [
    "Tell the bar what you like and they will mix it for you.",
    "Dites au bar ce que vous aimez, il le prépare pour vous.",
  ],
  "cocktails-shakes-9": ["A MyWay house mocktail, made without alcohol.", "Un cocktail maison MyWay, sans alcool."],
  "cocktails-shakes-10": ["Gin, lemon juice, syrup and soda: long, sharp and sparkling.", "Gin, jus de citron, sirop et soda : long, acidulé et pétillant."],
  "cocktails-shakes-11": [
    "Tequila, orange juice and syrup, in the colours of a sunrise.",
    "Tequila, jus d’orange et sirop, aux couleurs du lever de soleil.",
  ],
  "cocktails-shakes-12": ["The bar’s own mix, made without alcohol.", "Le mélange du bar, préparé sans alcool."],
  "cocktails-shakes-14": [
    "Rum, coconut cream, pineapple juice and lime: creamy and tropical.",
    "Rhum, crème de coco, jus d’ananas et citron vert : onctueux et tropical.",
  ],
  "cocktails-shakes-15": ["A MyWay signature cocktail. Ask the bar what goes in it.", "Un cocktail signature MyWay. Demandez sa composition au bar."],
  "cocktails-shakes-16": ["A MyWay signature cocktail. Ask the bar what goes in it.", "Un cocktail signature MyWay. Demandez sa composition au bar."],
  "cocktails-shakes-17": ["Our mojito with passion fruit, mint and soda.", "Notre mojito au fruit de la passion, à la menthe et au soda."],
  "cocktails-shakes-18": ["Our mojito with clementine, mint and soda.", "Notre mojito à la clémentine, à la menthe et au soda."],
  "cocktails-shakes-19": ["Rum, syrup, soda and fresh mint leaves.", "Rhum, sirop, soda et feuilles de menthe fraîche."],
  "cocktails-shakes-21": ["A MyWay house cocktail with alcohol. Ask the bar what goes in it.", "Un cocktail maison MyWay avec alcool. Demandez sa composition au bar."],
  "cocktails-shakes-22": ["A mix of fruit juices, made without alcohol.", "Un mélange de jus de fruits, sans alcool."],
  "cocktails-shakes-23": [
    "Baileys and vanilla syrup under whipped cream: a dessert in a glass.",
    "Baileys et sirop de vanille sous une crème fouettée : un dessert dans un verre.",
  ],
  "cocktails-shakes-24": ["Rum, lime juice and syrup, shaken and served cold.", "Rhum, jus de citron vert et sirop, frappés et servis bien frais."],
  "cocktails-shakes-25": ["Rum or vodka with Coca-Cola and a wedge of lime.", "Rhum ou vodka, Coca-Cola et un quartier de citron vert."],
  "cocktails-shakes-26": ["Our mojito with mango, mint and soda.", "Notre mojito à la mangue, à la menthe et au soda."],

  // Desserts
  "dessert-1": ["Warm waffles covered in Nutella. Contains hazelnuts.", "Gaufres chaudes nappées de Nutella. Contient des noisettes."],
  "dessert-2": ["Crisp pastry filled with sharp, sweet lemon cream.", "Pâte croustillante garnie d’une crème au citron acidulée."],
  "dessert-3": [
    "We help you celebrate a birthday at your table. Contact us to arrange it.",
    "Nous vous aidons à fêter un anniversaire à votre table. Contactez-nous pour l’organiser.",
  ],
  "dessert-4": ["Soft donuts with chocolate.", "Beignets moelleux au chocolat."],
  "dessert-5": [
    "A 15 cm birthday cake for a small group. Order ahead and tell us the name to write on it.",
    "Un gâteau d’anniversaire de 15 cm pour un petit groupe. Commandez à l’avance et indiquez-nous le prénom à écrire.",
  ],
  "dessert-6": [
    "A French classic: thin layers of almond sponge, coffee cream and chocolate. Contains nuts.",
    "Un classique français : fines couches de biscuit aux amandes, crème au café et chocolat. Contient des fruits à coque.",
  ],
  "dessert-7": ["A chocolate dessert from our pastry counter.", "Un dessert au chocolat de notre comptoir à pâtisseries."],
  "dessert-8": ["A vanilla dessert from our pastry counter.", "Un dessert à la vanille de notre comptoir à pâtisseries."],
  "dessert-9": [
    "A 25 cm birthday cake for a larger party. Order ahead and tell us the name to write on it.",
    "Un gâteau d’anniversaire de 25 cm pour une plus grande fête. Commandez à l’avance et indiquez-nous le prénom à écrire.",
  ],
  "dessert-10": ["The Alexandra cake, from our pastry counter.", "Le gâteau Alexandra, de notre comptoir à pâtisseries."],
  "dessert-11": ["A rich, soft slice of chocolate cake.", "Une part de gâteau au chocolat, riche et moelleuse."],
  "dessert-12": [
    "A two-tier birthday cake for a big celebration. Please order ahead.",
    "Un gâteau d’anniversaire à deux étages pour une grande fête. À commander à l’avance.",
  ],
  "dessert-13": ["Our classic birthday cake. Please order ahead.", "Notre gâteau d’anniversaire classique. À commander à l’avance."],
  "dessert-14": [
    "Warm chocolate cake with a melting centre, served with vanilla ice cream.",
    "Gâteau au chocolat chaud au cœur coulant, servi avec une glace à la vanille.",
  ],
  "dessert-15": ["Soft red sponge layered with cream.", "Génoise rouge moelleuse, garnie de crème."],
  "dessert-16": [
    "The Italian classic: coffee-soaked biscuit, mascarpone cream and cocoa.",
    "Le classique italien : biscuit imbibé de café, crème au mascarpone et cacao.",
  ],
  "dessert-17": [
    "Thin crepes with Nutella and blueberry sauce. Contains hazelnuts.",
    "Fines crêpes au Nutella et à la sauce aux myrtilles. Contient des noisettes.",
  ],
  "dessert-18": ["Soft cake with sweet caramel.", "Gâteau moelleux au caramel."],

  // Fruit juice
  "fruit-juice-1": ["Passion fruit and watermelon, freshly pressed together.", "Fruit de la passion et pastèque, fraîchement pressés."],
  "fruit-juice-2": ["Passion fruit, pineapple and watermelon, freshly pressed together.", "Fruit de la passion, ananas et pastèque, fraîchement pressés."],
  "fruit-juice-3": ["Passion fruit and pineapple, freshly pressed together.", "Fruit de la passion et ananas, fraîchement pressés."],
  "fruit-juice-4": ["Apples, freshly pressed when you order.", "Pommes fraîchement pressées à la commande."],
  "fruit-juice-5": ["Watermelon, freshly pressed: light and thirst-quenching.", "Pastèque fraîchement pressée : légère et désaltérante."],
  "fruit-juice-6": ["Pineapple, freshly pressed: sweet with a little bite.", "Ananas fraîchement pressé : sucré et légèrement acidulé."],

  // Ice cream
  "ice-cream-1": ["One ice cream cone, to eat in or on the way.", "Un cornet de glace, sur place ou en chemin."],
  "ice-cream-2": ["Smooth Italian-style ice cream. Ask for today’s flavours.", "Glace onctueuse à l’italienne. Demandez les parfums du jour."],

  // Cameroonian classics
  "local-1": [
    "Cameroon’s best-known dish: bitterleaf stewed with ground peanuts, in our richer “royale” version. Contains peanuts.",
    "Le plat le plus connu du Cameroun : feuilles de ndolè mijotées aux arachides, dans notre version « royale ». Contient des arachides.",
  ],

  // Drinks without alcohol
  "non-alcoholic-1": ["Energy drink, served cold.", "Boisson énergisante, servie fraîche."],
  "non-alcoholic-2": ["Malt drink, served cold.", "Boisson maltée, servie fraîche."],
  "non-alcoholic-3": ["Sweet, dark malt drink without alcohol.", "Boisson maltée brune et sucrée, sans alcool."],
  "non-alcoholic-4": ["Fizzy fruit-flavoured soft drink, served cold.", "Soda fruité, servi frais."],
  "non-alcoholic-5": ["Soft drink, served cold.", "Boisson sans alcool, servie fraîche."],
  "non-alcoholic-6": ["Hot tea with ginger: warm and spicy.", "Thé chaud au gingembre, épicé et réconfortant."],
  "non-alcoholic-7": ["Fizzy lemon and lime soft drink, served cold.", "Soda au citron et citron vert, servi frais."],

  // Pasta and rice
  "pasta-5": ["Fusilli pasta and chicken in a creamy sauce.", "Pâtes fusilli et poulet dans une sauce crémeuse."],
  "pasta-6": [
    "Layers of pasta, meat sauce and melted cheese, baked in the oven.",
    "Couches de pâtes, de sauce à la viande et de fromage fondu, gratinées au four.",
  ],
  "pasta-7": ["Pasta in a slow-cooked tomato and minced meat sauce.", "Pâtes dans une sauce tomate mijotée à la viande hachée."],

  // Pizzas
  "pizza-1": ["Small pizza with shrimp, tomato sauce and melted cheese.", "Petite pizza aux crevettes, sauce tomate et fromage fondu."],
  "pizza-2": ["Medium pizza with shrimp, tomato sauce and melted cheese.", "Pizza moyenne aux crevettes, sauce tomate et fromage fondu."],
  "pizza-3": ["Large pizza with shrimp, tomato sauce and melted cheese, to share.", "Grande pizza aux crevettes, sauce tomate et fromage fondu, à partager."],
  "pizza-4": ["Small pizza with minced beef, tomato sauce and melted cheese.", "Petite pizza à la viande hachée de bœuf, sauce tomate et fromage fondu."],
  "pizza-5": ["Medium pizza with minced beef, tomato sauce and melted cheese.", "Pizza moyenne à la viande hachée de bœuf, sauce tomate et fromage fondu."],
  "pizza-6": ["Large pizza with minced beef, tomato sauce and melted cheese, to share.", "Grande pizza à la viande hachée de bœuf, sauce tomate et fromage fondu, à partager."],
  "pizza-7": ["Small pizza with ham, tomato sauce and melted cheese.", "Petite pizza au jambon, sauce tomate et fromage fondu."],
  "pizza-8": ["Medium pizza with ham, tomato sauce and melted cheese.", "Pizza moyenne au jambon, sauce tomate et fromage fondu."],
  "pizza-9": ["Large pizza with ham, tomato sauce and melted cheese, to share.", "Grande pizza au jambon, sauce tomate et fromage fondu, à partager."],
  "pizza-10": ["Large pizza with chicken, tomato sauce and melted cheese, to share.", "Grande pizza au poulet, sauce tomate et fromage fondu, à partager."],
  "pizza-11": ["Medium pizza with chicken, tomato sauce and melted cheese.", "Pizza moyenne au poulet, sauce tomate et fromage fondu."],
  "pizza-12": ["Small pizza with chicken, tomato sauce and melted cheese.", "Petite pizza au poulet, sauce tomate et fromage fondu."],
  "pizza-13": ["Pizza flavours rolled into a wrap, easy to eat on the go.", "Les saveurs de la pizza roulées dans un wrap, facile à emporter."],

  // Seafood
  "seafood-1": [
    "Cameroonian ndomba: catfish cooked slowly in leaves with local spices.",
    "Le ndomba camerounais : mâchoiron cuit doucement en feuilles avec des épices locales.",
  ],
  "seafood-2": ["Large prawns, seasoned and cooked in their shells.", "Grosses gambas assaisonnées, cuites dans leur carapace."],
  "seafood-3": ["An extra-large sea bass, seasoned and grilled in the oven. Good for sharing.", "Un très grand bar assaisonné et grillé au four. Idéal à partager."],
  "seafood-4": ["Seasoned shrimp, cooked until just pink.", "Crevettes assaisonnées, cuites juste à point."],
  "seafood-5": ["A thick fillet of captain fish, seasoned and grilled.", "Un pavé de capitaine épais, assaisonné et grillé."],
  "seafood-6": ["Sea bass, seasoned and grilled in the oven.", "Bar assaisonné et grillé au four."],

  // Spirits
  "spirits-1": ["French cognac, aged longer for a rounder taste. By the bottle.", "Cognac français vieilli plus longtemps, plus rond en bouche. À la bouteille."],
  "spirits-2": ["One shot of a standard spirit. Ask the bar what is available.", "Un shot d’alcool classique. Demandez le choix au bar."],
  "spirits-3": ["One stronger shot. Ask the bar what is available.", "Un shot plus corsé. Demandez le choix au bar."],
  "spirits-4": ["Highland single malt Scotch whisky, aged 14 years. By the bottle.", "Whisky écossais single malt des Highlands, 14 ans d’âge. À la bouteille."],
  "spirits-5": ["Irish cream liqueur with whiskey and cocoa. By the bottle.", "Liqueur irlandaise à la crème, au whiskey et au cacao. À la bouteille."],
  "spirits-6": ["Highland single malt Scotch whisky, light and fruity. By the bottle.", "Whisky écossais single malt des Highlands, léger et fruité. À la bouteille."],
  "spirits-7": ["Highland single malt Scotch whisky, aged 12 years. By the bottle.", "Whisky écossais single malt des Highlands, 12 ans d’âge. À la bouteille."],
  "spirits-8": ["French cognac, lively and woody. 70 cl bottle.", "Cognac français, vif et boisé. Bouteille de 70 cl."],
  "spirits-9": ["Blended Scotch whisky with a light smoky note. By the bottle.", "Whisky écossais blended, légèrement fumé. À la bouteille."],
  "spirits-10": ["Speyside single malt Scotch whisky matured in three kinds of cask. By the bottle.", "Whisky écossais single malt du Speyside, vieilli dans trois types de fûts. À la bouteille."],
  "spirits-11": ["Blended Scotch whisky, aged 18 years. By the bottle.", "Whisky écossais blended, 18 ans d’âge. À la bouteille."],
  "spirits-12": ["Blended Scotch whisky, aged 12 years. By the bottle.", "Whisky écossais blended, 12 ans d’âge. À la bouteille."],

  // Wine and champagne
  "wines-champagne-1": ["Red wine, by the bottle.", "Vin rouge, à la bouteille."],
  "wines-champagne-2": ["Merlot red wine, soft and fruity. By the bottle.", "Vin rouge merlot, souple et fruité. À la bouteille."],
  "wines-champagne-3": ["Cabernet Sauvignon red wine, full-bodied. By the bottle.", "Vin rouge cabernet sauvignon, corsé. À la bouteille."],
  "wines-champagne-4": ["Wine by the bottle. Ask our team about it.", "Vin à la bouteille. Demandez conseil à notre équipe."],
  "wines-champagne-5": ["Red wine from Haut-Médoc, Bordeaux. By the bottle.", "Vin rouge du Haut-Médoc, Bordeaux. À la bouteille."],
  "wines-champagne-6": ["Red wine from Haut-Médoc, Bordeaux. By the bottle.", "Vin rouge du Haut-Médoc, Bordeaux. À la bouteille."],
  "wines-champagne-7": ["Sweeter style of Moët & Chandon champagne. By the bottle.", "Champagne Moët & Chandon plus doux. À la bouteille."],
  "wines-champagne-8": ["Sparkling rosé, served chilled. By the bottle.", "Rosé effervescent, servi bien frais. À la bouteille."],
  "wines-champagne-9": ["French champagne from Veuve Clicquot. By the bottle.", "Champagne français de la maison Veuve Clicquot. À la bouteille."],
  "wines-champagne-10": ["Rosé wine from Bordeaux, served chilled. By the bottle.", "Vin rosé de Bordeaux, servi frais. À la bouteille."],
  "wines-champagne-11": ["Moët & Chandon’s classic brut champagne. By the bottle.", "Le champagne brut classique de Moët & Chandon. À la bouteille."],
  "wines-champagne-12": ["Blue Nun wine, by the bottle.", "Vin Blue Nun, à la bouteille."],
  "wines-champagne-13": ["Sweet wine from Bordeaux, served chilled. By the bottle.", "Vin moelleux de Bordeaux, servi frais. À la bouteille."],
  "wines-champagne-14": ["Red Bordeaux, 2018 vintage. By the bottle.", "Bordeaux rouge, millésime 2018. À la bouteille."],
  "wines-champagne-15": ["Sweet wine, served chilled. By the bottle.", "Vin moelleux, servi frais. À la bouteille."],
  "wines-champagne-16": ["Red wine from Château Barreyres in Haut-Médoc, Bordeaux. By the bottle.", "Vin rouge du Château Barreyres, Haut-Médoc, Bordeaux. À la bouteille."],
  "wines-champagne-17": ["Sweet wine from Bergerac, in south-west France. By the bottle.", "Vin moelleux de Bergerac, dans le sud-ouest de la France. À la bouteille."],
  "wines-champagne-18": ["Lightly sweet rosé from Anjou, in the Loire. By the bottle.", "Rosé légèrement doux d’Anjou, dans la Loire. À la bouteille."],
  "wines-champagne-19": ["Red wine from Bordeaux, by the bottle.", "Vin rouge de Bordeaux, à la bouteille."],
};
