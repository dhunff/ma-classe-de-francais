/* Thẻ ghi nhớ Chủ đề 2 đến 9 (01/01/2027). Hàng thường của bảng « Từ / Nghĩa / Ví dụ » tự thành thẻ (theTuBang ở
 * shared/theGiaoTrinh.js). File này chỉ soạn tay phần không tự tách được: hàng gộp nhiều từ, bảng khuôn khác.
 * Mỗi dòng: tiếng Pháp | nghĩa | câu ví dụ. Từ phải có trong bài học đó (check:giaotrinh canh). */
const doc = (s) => s.trim().split("\n").map((d) => d.split("|").map((x) => x.trim()));

export const THE_RIENG = {
  "a1-cd2-tv-gia-dinh": doc(`
le père | bố
la mère | mẹ
les parents | bố mẹ
le fils | con trai
la fille | con gái
les enfants | con cái
le frère | anh trai, em trai | Je n'ai pas de frère.
la sœur | chị gái, em gái
le grand-père | ông
la grand-mère | bà
les grands-parents | ông bà
le petit-fils | cháu trai (của ông bà)
la petite-fille | cháu gái (của ông bà)
l'oncle | chú, bác trai, cậu
la tante | cô, dì, bác gái
le cousin / la cousine | anh chị em họ
le neveu | cháu trai (của cô, chú)
la nièce | cháu gái (của cô, chú)
le mari | chồng
la femme | vợ
l'époux / l'épouse | chồng / vợ (trang trọng, giấy tờ)
le bébé | em bé
l'aîné / l'aînée | con cả
le cadet / la cadette | con thứ, em
le fils unique / la fille unique | con một
le jumeau / la jumelle | anh em sinh đôi
le beau-père | bố dượng; bố chồng, bố vợ
la belle-mère | mẹ kế; mẹ chồng, mẹ vợ
le demi-frère / la demi-sœur | anh chị em cùng cha khác mẹ hoặc cùng mẹ khác cha
le beau-frère | anh rể, em rể
la belle-sœur | chị dâu, em dâu`),
  "a1-cd2-tv-hon-nhan": doc(`
marié / mariée | đã kết hôn | Elle est mariée avec Paul.
pacsé / pacsée | chung sống có đăng ký (PACS, ở Pháp) | Ils sont pacsés.
divorcé / divorcée | đã ly hôn | Mes parents sont divorcés.
séparé / séparée | đã ly thân | Ils sont séparés.
veuf / veuve | góa vợ / góa chồng | Ma grand-mère est veuve.
fiancé / fiancée | đã đính hôn | Mon frère est fiancé.
le copain / la copine | bạn trai / bạn gái (thân mật) | C'est la copine de Léo.`),
  "a1-cd2-tv-ngoai-hinh": doc(`
grand / grande | cao | Il est grand et mince.
petit / petite | thấp
de taille moyenne | tầm thước
mince | thon thả | Il est grand et mince.
gros / grosse | mập
rond / ronde | tròn trịa
sportif / sportive | dáng thể thao
maigre | gầy
jeune | trẻ | Elle est jeune.
âgé / âgée | lớn tuổi
vieux / vieille | già
d'âge moyen | trung niên
un enfant | trẻ em
un adolescent / un ado | thiếu niên
un adulte | người lớn
les cheveux courts | tóc ngắn | Il a les cheveux courts et frisés.
les cheveux longs | tóc dài | Elle a les cheveux longs et noirs.
les cheveux mi-longs | tóc ngang vai
les cheveux raides | tóc thẳng
les cheveux frisés | tóc xoăn
les cheveux bouclés | tóc gợn sóng
les cheveux bruns | tóc nâu sẫm
les cheveux blonds | tóc vàng
les cheveux roux | tóc đỏ hung
les cheveux noirs | tóc đen
les cheveux blancs | tóc bạc
les cheveux châtains | tóc nâu hạt dẻ
les yeux noirs | mắt đen
les yeux marron | mắt nâu | Il a les yeux marron.
les yeux bleus | mắt xanh dương
les yeux verts | mắt xanh lá
une barbe | râu quai nón | Il a une barbe.
une moustache | ria mép
des lunettes | kính | Il porte des lunettes.
un grain de beauté | nốt ruồi
des taches de rousseur | tàn nhang
un tatouage | hình xăm
un piercing | khuyên xỏ
chauve | hói | Il est chauve.
beau / belle | đẹp
joli / jolie | xinh | Elle est très jolie.
mignon / mignonne | dễ thương
élégant / élégante | thanh lịch`),
  "a1-cd2-tv-tinh-cach": doc(`
gentil / gentille | tốt bụng
méchant / méchante | xấu tính
sympathique | dễ mến
antipathique | khó ưa
drôle | vui tính
sérieux / sérieuse | nghiêm túc
calme | điềm tĩnh
nerveux / nerveuse | hay lo, bồn chồn
timide | nhút nhát
sociable | hòa đồng
bavard / bavarde | nói nhiều
silencieux / silencieuse | ít nói
travailleur / travailleuse | chăm chỉ
paresseux / paresseuse | lười
patient / patiente | kiên nhẫn
impatient / impatiente | thiếu kiên nhẫn
généreux / généreuse | hào phóng
égoïste | ích kỷ
poli / polie | lễ phép
impoli / impolie | vô lễ
ordonné / ordonnée | ngăn nắp
désordonné / désordonnée | bừa bộn
optimiste | lạc quan
pessimiste | bi quan
intelligent / intelligente | thông minh
bête | ngốc
courageux / courageuse | dũng cảm
peureux / peureuse | nhát gan
dynamique | năng động
fatigué / fatiguée | uể oải, mệt`),
  "a1-cd2-tv-vat-nuoi": doc(`
un chien / une chienne | con chó
un chat / une chatte | con mèo
un oiseau / des oiseaux | con chim
un cheval / des chevaux | con ngựa`),
  "a1-cd2-tv-ban-be": {
    TP: doc(`
un ami / une amie | bạn
un copain / une copine | bạn (thân mật)
le meilleur ami / la meilleure amie | bạn thân nhất
un voisin / une voisine | hàng xóm
un collègue / une collègue | đồng nghiệp
un colocataire / un coloc | bạn ở chung nhà
un invité / une invitée | khách mời`),
    JR: doc(`
un copain / une copine de classe | bạn cùng lớp (thân mật)
le professeur principal / le prof principal | giáo viên chủ nhiệm
un élève / une élève | học sinh
un correspondant / une correspondante | bạn trao đổi thư
un délégué / une déléguée | lớp trưởng (đại diện lớp)
un nouveau / une nouvelle | học sinh mới`),
  },
  "a1-cd3-tv-gio": doc(`
sept heures du matin | 7 h 00 sáng
sept heures cinq | 7 h 05
sept heures et quart | 7 h 15 (cách nói thường ngày)
sept heures quinze | 7 h 15 (cách nói trên lịch, thông báo)
sept heures et demie | 7 h 30 (cách nói thường ngày)
sept heures trente | 7 h 30 (cách nói trên lịch, thông báo)
huit heures moins vingt | 7 h 40
huit heures moins le quart | 7 h 45 (cách nói thường ngày)
sept heures quarante-cinq | 7 h 45 (cách nói trên lịch, thông báo)
midi | 12 giờ trưa
midi et demi | 12 h 30 trưa
deux heures dix de l'après-midi | 14 h 10 (cách nói thường ngày)
quatorze heures dix | 14 h 10 (cách nói trên lịch, thông báo)
huit heures moins dix du soir | 19 h 50 (cách nói thường ngày)
dix-neuf heures cinquante | 19 h 50 (cách nói trên lịch, thông báo)
minuit | 0 giờ, nửa đêm`),
  "a1-cd3-tv-ngay": doc(`
aujourd'hui | hôm nay
demain | ngày mai | Demain, c'est samedi.
hier | hôm qua
ce matin | sáng nay
ce soir | tối nay | Tu es libre ce soir ?
cet après-midi | chiều nay
la semaine | tuần
en semaine | ngày thường | En semaine, je me lève tôt.
tôt | sớm | En semaine, je me lève tôt.
tard | muộn | Je me couche tard.`),
  "a1-cd3-tv-hoat-dong": doc(`
se réveiller | thức giấc
se lever | dậy, ra khỏi giường
se doucher | tắm vòi sen
se laver | rửa, tắm
se brosser les dents | đánh răng
s'habiller | mặc quần áo
se maquiller | trang điểm
se raser | cạo râu
se coiffer | chải tóc
prendre le petit-déjeuner | ăn sáng
partir | rời nhà, đi
aller au travail | đi làm
prendre le bus | đi xe buýt
travailler | làm việc
étudier | học
déjeuner | ăn trưa
faire une pause | nghỉ giải lao
finir le travail | xong việc
faire du sport | chơi thể thao
faire les courses | đi chợ, mua sắm
sortir avec des amis | đi chơi với bạn
rentrer à la maison | về nhà
faire les devoirs | làm bài tập
préparer le dîner | nấu bữa tối
dîner | ăn tối
regarder la télévision | xem tivi
lire | đọc
se reposer | nghỉ ngơi
se déshabiller | cởi đồ
se coucher | đi ngủ, lên giường
dormir | ngủ`),
  "a1-cd3-tv-thoi-gian-bieu": {
    TP: doc(`
les horaires de travail | giờ làm việc
être libre | rảnh
être occupé / être occupée | bận
à temps plein | toàn thời gian
à temps partiel | bán thời gian
ouvert | mở cửa
fermé | đóng cửa`),
    JR: doc(`
la récréation / la récré | giờ ra chơi
une heure de permanence | giờ tự học (trống tiết)`),
  },
  "a1-cd3-tv-tan-suat": doc(`
toujours | luôn luôn | Je prends toujours un café le matin.
tous les jours | mỗi ngày | Je me douche tous les jours.
souvent | thường | Il fait souvent la cuisine.
parfois | thỉnh thoảng | Parfois, je vais au cinéma.
de temps en temps | đôi khi, lâu lâu một lần
rarement | hiếm khi | Elle regarde rarement la télé.
ne... jamais | không bao giờ | Je ne fume jamais.
une fois par semaine | một lần một tuần
deux fois par jour | hai lần một ngày`),
  "a1-cd4-tv-rau-qua": doc(`
les fruits | trái cây | Mangez cinq fruits et légumes par jour !
les légumes | rau củ | Mangez cinq fruits et légumes par jour !`),
  "a1-cd4-tv-thit-ca": doc(`
l'œuf / les œufs | trứng | Une boîte de six œufs.
la farine | bột mì | Pour les crêpes, il faut de la farine et du sucre.
le sucre | đường | Pour les crêpes, il faut de la farine et du sucre.
le sel | muối
l'huile | dầu ăn`),
  "a1-cd4-tv-do-uong": {
    chung: doc(`
l'eau | nước | Une bouteille d'eau minérale.
le jus | nước ép | Un jus de pomme, s'il te plaît.
le soda | nước ngọt có ga | Pas de soda à la cantine !`),
    TP: doc(`le vin | rượu vang | Un verre de vin rouge, s'il vous plaît.`),
  },
  "a1-cd4-tv-nha-hang": doc(`
le restaurant | nhà hàng | On déjeune au restaurant ?
le plat principal | món chính
le serveur / la serveuse | người phục vụ | Le serveur apporte la carte.`),
  "a1-cd4-tv-cua-hang": doc(`
la boulangerie | tiệm bánh mì
le boulanger / la boulangère | thợ làm bánh mì
la pâtisserie | tiệm bánh ngọt
le pâtissier / la pâtissière | thợ làm bánh ngọt
la boucherie | cửa hàng thịt
le boucher / la bouchère | người bán thịt
la charcuterie | cửa hàng thịt nguội
la poissonnerie | cửa hàng cá
le poissonnier / la poissonnière | người bán cá
la fromagerie | cửa hàng phô mai
l'épicerie | tiệm tạp hóa
l'épicier / l'épicière | chủ tiệm tạp hóa
le marché | chợ
le marchand / la marchande | người bán ở chợ
le supermarché | siêu thị
le caissier / la caissière | nhân viên thu ngân
la caisse | quầy tính tiền | Payez à la caisse, s'il vous plaît.`),
  "a1-cd4-tv-don-vi": doc(`
un kilo de | một ký | un kilo de pommes
un demi-kilo de | nửa ký | un demi-kilo de cerises
un litre de | một lít | un litre de lait
une bouteille de | một chai | une bouteille d'eau
un paquet de | một gói | un paquet de pâtes
une boîte de | một hộp | une boîte de six œufs
un pot de | một hũ | un pot de confiture
une tranche de | một lát | quatre tranches de jambon
un morceau de | một miếng | un morceau de fromage
une part de | một phần (bánh) | une part de tarte
une douzaine de | một tá (12) | une douzaine d'œufs
un verre de | một ly | un verre d'eau
une tasse de | một tách | une tasse de thé`),
  "a1-cd4-tv-tien": doc(`
l'euro | đồng euro | Ça coûte deux euros.
payer par carte | trả bằng thẻ | Je paie par carte.
payer en espèces | trả bằng tiền mặt
cher | đắt | C'est trop cher !
pas cher | rẻ
en promotion | đang khuyến mãi | Les fraises sont en promotion.`),
  "a1-cd4-tv-so-thich": doc(`
j'adore | rất thích | J'adore le chocolat, je déteste le poisson.
j'aime | thích
je n'aime pas | không thích
je déteste | ghét | J'adore le chocolat, je déteste le poisson.
avoir faim | đói
avoir soif | khát | J'ai soif : je voudrais de l'eau.
bon / bonne | ngon
délicieux / délicieuse | rất ngon | Ce gâteau est délicieux !
sucré | ngọt
salé | mặn | Je préfère le salé.
chaud | nóng | Une soupe chaude.
froid | lạnh
végétarien / végétarienne | ăn chay | Elle est végétarienne : pas de viande.`),
  "a1-cd5-tv-noi-cong-cong": doc(`le commissariat | đồn cảnh sát | Le commissariat est à côté de la mairie.`),
  "a1-cd5-tv-cua-hang": doc(`le distributeur | máy rút tiền | Il y a un distributeur devant la banque.`),
  "a1-cd5-tv-phuong-tien": doc(`
le tramway / le tram | tàu điện mặt đất | Le tram passe toutes les cinq minutes.
prendre le bus | đi xe buýt
prendre le métro | đi tàu điện ngầm | Prenez le métro, ligne 4.
monter dans | lên (xe)
descendre de | xuống (xe) | Je descends du bus à la gare.
le conducteur / la conductrice | người lái xe | Le conducteur du bus est sympa.
le passager / la passagère | hành khách | Les passagers attendent sur le quai.`),
  "a1-cd5-tv-chi-duong": doc(`
tourner à droite | rẽ phải | Tournez à droite après la banque.
tourner à gauche | rẽ trái
prendre la première rue | đi vào con đường đầu tiên
le feu | đèn giao thông | Au feu, traversez.
c'est près | ở gần đây | La poste, c'est près d'ici ?
c'est loin | ở xa
être perdu / être perdue | bị lạc | Excusez-moi, je suis perdu.`),
  "a1-cd5-tv-ve-tau": doc(`
le billet | vé (tàu hỏa, máy bay) | Un billet pour Lyon, s'il vous plaît.
le ticket | vé (tàu điện, xe buýt) | Un carnet de dix tickets.
le départ | giờ đi | Départ à 10 h 15, arrivée à 12 h 20.
l'arrivée | giờ đến | Départ à 10 h 15, arrivée à 12 h 20.
partir | khởi hành | Le train part à 8 h et arrive à 10 h.
arriver | đến nơi | Le train part à 8 h et arrive à 10 h.
le retard | sự chậm trễ | Le train a vingt minutes de retard.
être en retard | bị trễ
annulé / annulée | bị huỷ | Le vol AF 254 est annulé.
la porte d'embarquement | cửa ra máy bay`),
  "a1-cd5-tv-bien-bao": doc(`
ENTRÉE | lối vào
SORTIE | lối ra
SORTIE DE SECOURS | lối thoát hiểm
OUVERT | đang mở cửa
FERMÉ | đóng cửa
POUSSEZ | đẩy
TIREZ | kéo
INTERDIT DE FUMER | cấm hút thuốc
ACCÈS INTERDIT | cấm vào
TOILETTES | nhà vệ sinh
ACCUEIL | quầy tiếp đón
INFORMATIONS | quầy thông tin
ATTENTION TRAVAUX | chú ý: đang thi công
RALENTIR | đi chậm lại
rez-de-chaussée | tầng trệt`),
  "a1-cd5-tv-quanh-truong": doc(`
le collège | trường trung học cơ sở | Mon collège est près de la gare.
le lycée | trường trung học phổ thông
la cour de récréation | sân trường`),
  "a1-cd6-tv-nha-o": doc(`le voisin / la voisine | hàng xóm | Ma voisine est très gentille.`),
  "a1-cd6-tv-do-dac": doc(`
le rideau / les rideaux | rèm cửa | Les rideaux sont verts.
la télévision / la télé | ti vi | La télé est devant le canapé.`),
  "a1-cd6-tv-bep": doc(`le réfrigérateur / le frigo | tủ lạnh | Le lait est dans le frigo.`),
  "a1-cd6-tv-mau-sac": doc(`
blanc / blanche | màu trắng | La porte est blanche.
noir / noire | màu đen | J'ai une chaise noire.
gris / grise | màu xám | Le canapé est gris.
bleu / bleue | màu xanh dương | Ma chambre est bleue.
vert / verte | màu xanh lá | La plante est verte.
violet / violette | màu tím | C'est une couverture violette.
rouge | màu đỏ | Le tapis est rouge.
jaune | màu vàng | Le mur de la cuisine est jaune.
rose | màu hồng | Elle a une lampe rose.
beige | màu be | Les rideaux sont beiges.
marron | màu nâu | La table est marron.
orange | màu cam | J'aime cette chaise orange.`),
  "a1-cd6-tv-mieu-ta": doc(`
grand / grande | rộng, lớn | La cuisine est grande.
petit / petite | nhỏ | C'est un petit studio.
clair / claire | sáng | Le salon est clair.
sombre | tối | Le couloir est sombre.
lumineux / lumineuse | nhiều ánh sáng | La chambre est lumineuse.
calme | yên tĩnh | La rue est très calme.
bruyant / bruyante | ồn ào | Ce quartier est bruyant.
moderne | hiện đại | Ils ont une cuisine moderne.
ancien / ancienne | cũ, cổ | C'est une maison ancienne.
neuf / neuve | mới tinh | Le frigo est neuf.
beau / belle | đẹp | Quelle belle terrasse !
confortable | thoải mái | Ce fauteuil est confortable.
agréable | dễ chịu | Le jardin est agréable.
propre | sạch | La salle de bains est propre.
sale | bẩn | Le tapis est sale.
meublé / meublée | có sẵn đồ đạc | Je cherche un studio meublé.
vide | trống | L'appartement est vide.
cher / chère | đắt | Cette maison est chère.`),
  "a1-cd6-tv-thue-nha": doc(`
le propriétaire / la propriétaire | chủ nhà | La propriétaire habite au premier étage.
le locataire / la locataire | người thuê nhà | Le nouveau locataire arrive samedi.
le colocataire / la colocataire | người ở ghép | Je cherche un colocataire.
un deux pièces | căn hộ 2 phòng (không tính bếp, phòng tắm)
charges comprises | đã gồm phí dịch vụ`),
  "a1-cd6-tv-phong-ngu": doc(`
la console de jeux | máy chơi game
bien rangé / bien rangée | gọn gàng | Ta chambre est bien rangée.`),
  "a1-cd6-tv-lop-hoc": doc(`le sac à dos | ba lô`),
  "a1-cd7-tv-the-thao": doc(`
le football / le foot | bóng đá | Ils jouent au foot dans le parc.
le tennis de table / le ping-pong | bóng bàn | Il y a une table de ping-pong au collège.
la gymnastique / la gym | thể dục | Ma grand-mère fait de la gym douce.`),
  "a1-cd7-tv-nghe-thuat": doc(`le chanteur / la chanteuse | ca sĩ | C'est ma chanteuse préférée.`),
  "a1-cd7-tv-giai-tri": doc(`la bande dessinée / la BD | truyện tranh | Astérix est une BD célèbre.`),
  "a1-cd7-tv-so-thich": doc(`
j'adore | rất thích, mê | J'adore la danse !
j'aime beaucoup | thích nhiều | J'aime beaucoup ce film.
j'aime bien | khá thích | J'aime bien le tennis.
ça va | cũng được | La télé ? Ça va, mais je préfère les livres.
je n'aime pas beaucoup | không thích lắm | Je n'aime pas beaucoup le shopping.
je n'aime pas | không thích | Je n'aime pas les jeux vidéo.
je n'aime pas du tout | hoàn toàn không thích | Je n'aime pas du tout le froid.
je déteste | ghét | Je déteste la pluie !
génial / géniale | tuyệt vời | Cette série est géniale !
intéressant / intéressante | thú vị, hay | L'exposition est intéressante.
amusant / amusante | vui, buồn cười | Ce jeu est très amusant.
facile | dễ
difficile | khó | Le ski, c'est difficile.
ennuyeux / ennuyeuse | chán | Ce match est ennuyeux.
fatigant / fatigante | mệt | La randonnée, c'est fatigant.`),
  "a1-cd7-tv-mua": doc(`
le printemps | mùa xuân | Au printemps, il y a des fleurs partout.
l'été | mùa hè | En été, on va à la plage.
l'automne | mùa thu | En automne, les arbres sont orange.
l'hiver | mùa đông | En hiver, on fait du ski.`),
  "a1-cd7-tv-dang-ky": doc(`
le débutant / la débutante | người mới bắt đầu | C'est un cours pour débutants.
gratuit / gratuite | miễn phí | Le premier cours est gratuit.
complet / complète | hết chỗ | Désolé, le spectacle est complet.`),
  "a1-cd7-tv-cau-lac-bo": doc(`
la colonie de vacances / la colo | trại hè | En juillet, je vais en colo.
l'animateur / l'animatrice | người phụ trách trại | Notre animatrice s'appelle Léna.`),
  "a1-cd8-tv-phu-kien": doc(`le bijou / les bijoux | đồ trang sức | Elle porte beaucoup de bijoux.`),
  "a1-cd8-tv-ta-quan-ao": doc(`
uni / unie | trơn, một màu | une cravate unie
court / courte | ngắn | une jupe courte
long / longue | dài | un manteau long
serré / serrée | chật, bó | des chaussures serrées
élégant / élégante | thanh lịch | une robe élégante`),
  "a1-cd8-tv-cua-hang": doc(`
trop grand / trop grande | quá rộng | La chemise est trop grande.
trop petit / trop petite | quá chật, quá nhỏ | Ces bottes sont trop petites.
le vendeur / la vendeuse | người bán hàng | La vendeuse est très gentille.`),
  "a1-cd8-tv-co-the": doc(`
l'œil / les yeux | mắt | Il a les yeux noirs.
le genou / les genoux | đầu gối | Elle a un bleu au genou.`),
  "a1-cd8-tv-om": doc(`être fatigué / être fatiguée | mệt | Tu es fatiguée ? Repose-toi.`),
  "a1-cd8-tv-bac-si": doc(`
le médecin / le docteur | bác sĩ | Je vais chez le médecin.
le dentiste / la dentiste | nha sĩ | J'ai rendez-vous chez la dentiste.`),
  "a1-cd8-tv-phong-y-te": doc(`
l'infirmier / l'infirmière | y tá | L'infirmière appelle mes parents.
être absent / être absente | vắng mặt | Mehdi est absent aujourd'hui.`),
  "a1-cd9-tv-le-hoi": doc(`
le cadeau / les cadeaux | món quà | J'ai un cadeau pour toi.
le gâteau / les gâteaux | bánh ngọt | Papa fait un gâteau au chocolat.
l'invité / l'invitée | khách mời | Il y a trente invités.`),
  "a1-cd9-tv-cong-viec": doc(`
le collègue / la collègue | đồng nghiệp | Ma collègue est en congé.
libre | rảnh | Je suis occupé ce matin, mais libre à 15 h.
occupé / occupée | bận | Je suis occupé ce matin, mais libre à 15 h.`),
  "a1-cd9-tv-truong-hoc": doc(`
le correspondant / la correspondante | bạn trao đổi thư | Ma correspondante habite à Nantes.`),
};
