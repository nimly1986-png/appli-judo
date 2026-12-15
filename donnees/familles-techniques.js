// =====================================================================
//  FAMILLES DE TECHNIQUES (classification du Kodokan) pour la page Passage de grade.
//  Ne contient ni niveau de ceinture ni contenu des fiches « Progression française ».
// =====================================================================
const FAMILLES = {
 "Te-waza": {
  "groupe": "Nage-waza",
  "sens": "techniques de bras"
 },
 "Koshi-waza": {
  "groupe": "Nage-waza",
  "sens": "techniques de hanche"
 },
 "Ashi-waza": {
  "groupe": "Nage-waza",
  "sens": "techniques de jambe"
 },
 "Sutemi-waza": {
  "groupe": "Nage-waza",
  "sens": "techniques de sacrifice (on tombe avec uke)"
 },
 "Osaekomi-waza": {
  "groupe": "Ne-waza",
  "sens": "immobilisations"
 },
 "Shime-waza": {
  "groupe": "Ne-waza",
  "sens": "étranglements"
 },
 "Kansetsu-waza": {
  "groupe": "Ne-waza",
  "sens": "clés de bras"
 }
};
const FAMILLE_DE = {"Haraï-goshi":"Koshi-waza","Ippon-seoi-nage":"Te-waza","De-ashi-barai":"Ashi-waza","Sumi-gaeshi":"Sutemi-waza","Kubi-nage":"Te-waza","Kata-guruma":"Te-waza","Hiza-guruma":"Ashi-waza","Tomoe-nage":"Sutemi-waza","Koshi-guruma":"Koshi-waza","Uki-otoshi":"Te-waza","Sasae-tsurikomi-ashi":"Ashi-waza","O-goshi":"Koshi-waza","Tai-otoshi":"Te-waza","Ko-soto-gari":"Ashi-waza","Tsurikomi-goshi":"Koshi-waza","Morote-seoi-nage":"Te-waza","Ko-uchi-gari":"Ashi-waza","Uchi-mata":"Ashi-waza","Okuri-ashi-barai":"Ashi-waza","Uki-goshi":"Koshi-waza","O-soto-gari":"Ashi-waza","O-uchi-gari":"Ashi-waza","Hon-gesa-gatame":"Osaekomi-waza","Kami-shiho-gatame":"Osaekomi-waza","Yoko-shiho-gatame":"Osaekomi-waza","Tate-shiho-gatame":"Osaekomi-waza","Ushiro-gesa-gatame":"Osaekomi-waza","Gyaku-juji-jime":"Shime-waza","Hadaka-jime":"Shime-waza","Kata-juji-jime":"Shime-waza","Nami-juji-jime":"Shime-waza","Okuri-eri-jime":"Shime-waza","Ude-hishigi-juji-gatame":"Kansetsu-waza","Ude-hishigi-ude-gatame":"Kansetsu-waza","Ude-garami":"Kansetsu-waza","Hane-goshi":"Koshi-waza","Sode-tsurikomi-goshi":"Koshi-waza","Tsuri-goshi":"Koshi-waza","Kuchiki-taoshi":"Te-waza","Tsubame-gaeshi":"Ashi-waza","Eri-seoi-nage":"Te-waza","Te-guruma":"Te-waza","Morote-gari":"Te-waza","O-guruma":"Ashi-waza","Ashi-guruma":"Ashi-waza","Ko-soto-gake":"Ashi-waza","O-soto-otoshi":"Ashi-waza","Ko-uchi-makikomi":"Ashi-waza","Ura-nage":"Sutemi-waza","Tani-otoshi":"Sutemi-waza","Yoko-guruma":"Sutemi-waza","Yoko-gake":"Sutemi-waza","Yoko-tomoe-nage":"Sutemi-waza","Uki-waza":"Sutemi-waza","Kuzure-kami-shiho-gatame":"Osaekomi-waza","Kuzure-tate-shiho-gatame":"Osaekomi-waza","Kuzure-yoko-shiho-gatame":"Osaekomi-waza","Sankaku-jime":"Shime-waza","Kata-ha-jime":"Shime-waza","Kata-te-jime":"Shime-waza","Sode-guruma-jime":"Shime-waza","Ude-hishigi-hiza-gatame":"Kansetsu-waza","Ude-hishigi-waki-gatame":"Kansetsu-waza","Utsuri-goshi":"Koshi-waza","Ushiro-goshi":"Koshi-waza","Uchi-mata-sukashi":"Ashi-waza","Sukui-nage":"Te-waza","Yama-arashi":"Ashi-waza","Seoi-otoshi":"Te-waza","Sumi-otoshi":"Te-waza","Kibisu-gaeshi":"Ashi-waza","O-soto-gaeshi":"Ashi-waza","Yoko-otoshi":"Sutemi-waza","Tawara-gaeshi":"Sutemi-waza","Harai-tsurikomi-ashi":"Ashi-waza","O-soto-guruma":"Ashi-waza","Yoko-wakare":"Sutemi-waza","Soto-makikomi":"Sutemi-waza","Harai-makikomi":"Sutemi-waza","Daki-wakare":"Sutemi-waza","Makura-gesa-gatame":"Osaekomi-waza","Kata-gatame":"Osaekomi-waza","Ashi-gatame-jime":"Shime-waza","Morote-jime":"Shime-waza","Tsukkomi-jime":"Shime-waza","Ryo-te-jime":"Shime-waza","Ude-hishigi-ashi-gatame":"Kansetsu-waza","Ude-hishigi-sankaku-gatame":"Kansetsu-waza","Ude-hishigi-hara-gatame":"Kansetsu-waza"};
