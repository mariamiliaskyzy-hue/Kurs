import React from 'react';
import {A, BEAT_SEC, COLORS, FINALE_SEC, FINALE_START_SEC, MONTAGE_BEATS, MONTAGE_START_SEC, S, sec} from '../config';
import {ShotDef, Tr} from './engine';
import {Caption, Collage, Credits, DarkBg, GoldFrame, Line, Slam, Split, Still, YearStamp} from './primitives';
import {BeforeAfter, FinaleCard, FlagCard, LeaderCard, OrnamentWord, Ring35, TitleCard, VideoFramed} from './cards';
import {hasPhoto} from '../lib/util';
import {AbsoluteFill} from 'remotion';
import building from '../../public/photos/building/building.json';

/**
 * МОНТАЖ ПАРАҒЫ (shot list).
 * at — кесу сәті (видео секунды): S('id') сөйлем басы, A('id','сөз') — сөз сәті, E('id') — соңы.
 * tr — кесудегі ауысу: flash | zoom | whip | glitch | shake | burn | ink | black | cut.
 * Ішкі уақыт (мәтін кіруі) — кесуден бергі кадр: L(shotAt, t).
 */
const L = (shotAt: number, t: number) => Math.max(0, sec(t - shotAt));
/** кесу сөйлем басынан сәл бұрын (визуал дауыстан озады) */
const lead = (t: number) => t - 0.12;

type Spec = Omit<ShotDef, 'el'> & {el: (at: number) => React.ReactNode};

const spec: Spec[] = [];
const add = (id: string, at: number, tr: Tr, el: (at: number) => React.ReactNode, label?: string) => spec.push({id, at, tr, el, label});

// ───────────────────────── 0. АТАУ ─────────────────────────
add('title', 0, 'cut', () => <TitleCard />, '0 · Атау');

// ───────────────────────── 1. ИНТРО · ТӘУЕЛСІЗДІК ─────────────────────────
add('i1', lead(S('i1')), 'flash', (at) => <FlagCard kz={L(at, A('i1', 'Қазақстан'))} />, '1 · 16 желтоқсан 1991');
add('i2', lead(S('i2')), 'zoom', (at) => <OrnamentWord word="ЕҢ ҰЛЫ КҮН" sub="ҒАСЫРЛАР БОЙЫ АРМАНДАҒАН" subAt={L(at, A('i2', 'армандаған'))} />);
add('i3', lead(S('i3')), 'glitch', () => (
  <>
    <Still k="achievements/a10_ramizder_aldynda" dim={0.55} />
    <Slam text="ТӘУЕЛСІЗДІК" at={2} size={150} spacing={10} />
  </>
));
add('i3b', A('i3', 'бейбітшілік') - 0.05, 'shake', () => (
  <>
    <Still k="today/03_kok_formada_tulary" dim={0.5} />
    <Slam text="БЕЙБІТШІЛІК" at={0} size={150} spacing={10} />
  </>
));
add('i3c', A('i3', 'еркіндік') - 0.05, 'shake', () => (
  <>
    <Still k="today/02_qyzyl_formada_tulary" dim={0.5} />
    <Slam text="ЕРКІНДІК" at={0} size={150} spacing={10} />
  </>
));
add('i3d', A('i3', 'болашағымызды') - 0.05, 'flash', (at) => (
  <>
    <Still k="achievements/a07_oqushylar_ecosana" dim={0.5} />
    <Slam text="БОЛАШАҚ" at={0} size={150} spacing={10} />
    <Line text="ӨЗ БОЛАШАҒЫМЫЗДЫ ӨЗІМІЗ ҚҰРУ МҮМКІНДІГІ" at={L(at, A('i3', 'болашағымызды') + 0.6)} y={700} size={34} spacing={6} weight={600} />
  </>
));
add('i4', lead(S('i4')), 'whip', () => (
  <>
    <Still k="today/03_kok_formada_tulary" />
    <Caption title="Елдің ең үлкен байлығы —" sub="білімді ұрпақ" at={8} />
  </>
));
add('i4b', A('i4', 'ал') - 0.1, 'whip', (at) => (
  <>
    <Still k="today/01_mektep_tobyi_106" />
    <Caption title="Білімді ұрпақ" sub="мектептен басталады" at={L(at, A('i4', 'мектептен'))} />
  </>
));
add('i5', lead(S('i5')), 'zoom', () => <Ring35 />, '35 жыл');
add('i5b', A('i5', 'сіздерге') - 0.1, 'flash', (at) => (
  <>
    <Still k="today/00_zhas_tulek_2021" place="left" />
    <Credits
      side="right"
      width={720}
      lines={[
        {t: 'Тарих пен тағылым', at: 6, small: true},
        {t: 'Мектебіміздің тарихы', at: 10, big: true},
        {t: '№106 «Қайнарбұлақ»', at: L(at, A('i5', 'сіздерге') + 1.4), gold: true},
      ]}
    />
  </>
));
add('i6', lead(S('i6')), 'zoom', (at) => (
  <>
    <Collage
      seed="c1"
      dim={0.75}
      ks={['today/00_zhas_tulek_2021', 'achievements/a04_diplomdar_tobyi', 'today/02_qyzyl_formada_tulary', 'achievements/a02_balalar_zhyly_2022', 'achievements/a11_medaldar_tu_aldynda', 'today/03_kok_formada_tulary', 'achievements/a05_zhenimpazdar_kubokpen', 'achievements/a07_oqushylar_ecosana', 'achievements/a10_ramizder_aldynda', 'achievements/a03_respublikalyq_konkurs']}
    />
    <Slam text="№106 «ҚАЙНАРБҰЛАҚ»" at={L(at, A('i6', 'талай') - 1.4)} size={100} spacing={6} y={505} />
    <Line text="ТАЛАЙ ТҮЛЕКТІ ӨМІРГЕ АТТАНДЫРҒАН БІЛІМ ОРДАСЫ" at={L(at, A('i6', 'талай') + 0.2)} y={610} size={30} spacing={5} weight={600} />
  </>
), 'Коллаж · білім ордасы');

// ───────────────────────── 2. ЕСКІ ТАРИХ (сепия) ─────────────────────────
add('h1', lead(S('h1')), 'burn', (at) => (
  <>
    <Still k="old/02_mektep_aldynda_sap" look="sepia" />
    <Caption title="Тарихы тереңде жатыр" sub="№106 «Қайнарбұлақ» жалпы орта білім беретін мектебі" at={L(at, A('h1', 'тарихы') - 0.8)} />
  </>
), '2 · Ескі тарих');
add('h2', lead(S('h2')), 'burn', () => (
  <>
    <Still k="old/01_synyp_agash_arasynda" look="sepia" />
    <YearStamp year="1932" label="МЕКТЕП ТАРИХЫНЫҢ БАСТАУЫ" at={3} size={150} />
  </>
));
add('h2b', A('h2', 'мектеп') - 0.1, 'flash', () => (
  <>
    <Still k="old/03_synyp_mugalimmen" look="sepia" />
    <YearStamp year="1932–1933" at={0} size={96} />
  </>
));
add('h2c', A('h2', 'зобалаңның') - 0.3, 'black', () => (
  <>
    <Still k="old/05_pionerler_sherusi" look="sepia" />
    <Caption title="Халық басынан өткен" sub="түрлі зобалаңның іздері" at={6} />
  </>
));
add('h3', lead(S('h3')), 'burn', () => <Still k="old/04_tulekter_ulttyk_kiimde" look="sepia" />);
add('h3b', A('h3', 'мектеп') - 0.1, 'flash', () => (
  <>
    <Still k="old/07_sabaq_ustinde" look="sepia" />
    <Caption title="Білім беру тоқтамаған" sub="қандай кезең болса да" at={4} />
  </>
));
add('h3c', A('h3', 'ағартушылық') - 0.1, 'black', () => (
  <>
    <Still k="old/09_kitaphanada" look="sepia" />
    <Caption title="Ағартушылық жұмыс" sub="үздіксіз жүргізілді" at={4} />
  </>
));

// ───────────────────────── 3. 1991–2026 ─────────────────────────
add('g1', lead(S('g1')), 'flash', () => (
  <>
    <Still k="old/08_ustazdar_eskertkish" look="warm" dim={0.55} film />
    <Slam text="1991 — 2026" at={3} size={160} spacing={8} />
    <Line text="ТӘУЕЛСІЗДІК ЖЫЛДАРЫНДАҒЫ МЕКТЕП" at={14} y={680} size={34} spacing={8} weight={600} />
  </>
), '3 · 1991–2026');
add('g2', lead(S('g2')), 'whip', (at) => (
  <>
    <Still k="old/11_synyp_aq_algyshta" look="warm" film />
    <Caption title="Оңтүстік Қазақстан облысы" sub="Сайрам ауданы білім бөлімі" at={L(at, A('g2', 'Сайрам') - 0.9)} />
  </>
));
add('g3', lead(S('g3')), 'whip', () => (
  <>
    <Still k="old/10_synyp_koktemde" look="warm" film />
    <Caption title="Сегіз жылдық мектеп" sub="«Қайнарбұлақ»" at={4} />
  </>
));
add('g4', lead(S('g4')), 'zoom', (at) => (
  <>
    <Still k="old/13_merekede_ulttyk_kiim" look="warm" dim={0.5} film />
    <Slam text="1997–1998" at={3} size={170} spacing={6} y={470} />
    <Slam text="ОРТА МЕКТЕП" at={L(at, A('g4', 'орта') - 0.1)} size={86} spacing={14} y={640} gold={false} font="body" weight={800} />
  </>
));
add('g5', lead(S('g5')), 'glitch', () => (
  <>
    <Split ks={['old/06_baqshada', 'old/12_pionerler_tusti']} look="warm" />
    <Caption title="Оқушылар қатары" sub="жыл сайын молая түседі" at={8} />
  </>
));
add('g6', lead(S('g6')), 'flash', (at) => (
  <>
    <Still k="today/00_zhas_tulek_2021" place="right" />
    <Credits
      side="left"
      width={640}
      lines={[
        {t: 'Мектеп түлектері', at: 4, small: true},
        {t: 'Үздік аттестат', at: 8, big: true},
        {t: '«Алтын белгі»', at: L(at, A('g6', '«Алтын')), big: true},
      ]}
    />
  </>
));
add('g7', lead(S('g7')), 'zoom', (at) => (
  <>
    <Still k="achievements/a04_diplomdar_tobyi" dim={0.62} />
    <Slam text="БИІК БЕЛЕСТЕР" at={L(at, A('g7', 'бағындырған') - 0.2)} size={130} spacing={8} />
    <Line text="1991 ЖЫЛДАН БЕРГІ ТҮЛЕКТЕР" at={L(at, A('g7', 'бағындырған') + 0.4)} y={690} size={36} spacing={8} weight={700} color={COLORS.gold} />
  </>
));
// Референс-1 «титр бағаны»: жолдар дикторға ілеседі, сурет ауысып тұрады (ауысу тек сол жақта)
const careerLines = (at: number) => [
  {t: 'Бүгінгі таңда', at: L(at, S('g8')) - 30, small: true},
  {t: 'Техника ғылымдарының докторлары', at: L(at, S('g8')) - 30},
  {t: 'Медицина докторлары', at: L(at, A('g8', 'медицина')) - 30},
  {t: 'Педагогика ғылымдарының кандидаттары', at: L(at, S('g9'))},
  {t: 'Тіл ғылымдарының шеберлері', at: L(at, A('g9', 'тіл'))},
  {t: 'және басқа мамандық иелері', at: L(at, S('g10'))},
  {t: 'Қазақстанның түкпір-түкпірінде', at: L(at, A('g10', 'Қазақстанның')), big: true},
];
// Мектептің үздік түлегі, PhD — «техника ғылымдарының докторлары» тұсында
add('g8', lead(S('g8')), 'black', () => (
  <>
    <Still k="akerke/01_portret" place="left" />
    <Credits
      side="right"
      width={760}
      lines={[
        {t: 'Мектептің үздік түлегі', at: 3, small: true},
        {t: 'Әріпбаева Ақерке', at: 6, big: true},
        {t: 'Ерқосайқызы', at: 10, gold: true},
        {t: 'Философия докторы (PhD)', at: 22},
        {t: 'Тоқыма материалдарының технологиясы және жобалау', at: 30, small: true},
      ]}
    />
  </>
), 'Ә. Ақерке · PhD');
add('g8b', A('g8', 'медицина') - 0.1, 'flash', () => (
  <>
    <Still k="akerke/02_phd_diplom" mode="framed" />
    <Caption title="Философия докторы (PhD)" sub="Әріпбаева Ақерке · 2019" at={4} />
  </>
));
add('g9', lead(S('g9')), 'glitch', (at) => (
  <>
    <Still k="achievements/a10_ramizder_aldynda" place="left" mode="framed" />
    <Credits side="right" width={720} lines={careerLines(at)} />
  </>
));
add('g10', lead(S('g10')), 'glitch', (at) => (
  <>
    <Still k="today/01_mektep_tobyi_106" place="left" mode="framed" />
    <Credits side="right" width={720} lines={careerLines(at)} />
  </>
));

// ───────────────────────── 4. БАСШЫЛАР ─────────────────────────
add('l1', lead(S('l1')), 'ink', () => <OrnamentWord word="МЕКТЕП БАСШЫЛАРЫ" sub="ТАРИХТЫ ЖАСАҒАН ТҰЛҒАЛАР" subAt={16} />, '4 · Басшылар');
add('l1b', A('l1', '1990') - 0.2, 'whip', () => <LeaderCard k={hasPhoto('leaders/syrlybek_qabylbekov') ? 'leaders/syrlybek_qabylbekov' : null} monogram="СҚ" name={'Қабылбеков\nСырлыбек'} years="1990–1997 · 2001–2011" nameAt={3} />);
add('l2', A('l2', 'жаңа') - 0.15, 'zoom', () => (
  <>
    <Still k="today/01_mektep_tobyi_106" />
    <Caption title="«Жаңа мектеп салып беріңіз!»" sub="Сырлыбек ағайдың өтініші" at={6} />
  </>
));
add('l3', lead(S('l3')), 'glitch', (at) => (
  <DarkBg>
    <Slam text="АУДАН ӘКІМДІГІ" at={2} size={110} spacing={8} y={460} gold={false} font="body" weight={800} />
    <Slam text="АУДАНДЫҚ БЮДЖЕТ" at={L(at, A('l3', 'аудандық'))} size={110} spacing={8} y={620} />
  </DarkBg>
));
add('l4', lead(S('l4')), 'flash', (at) => (
  <>
    <Still k="today/01_mektep_tobyi_106" dim={0.6} />
    <Slam text="250" at={2} size={260} spacing={4} y={440} />
    <Line text="ОҚУШЫҒА АРНАЛҒАН ЖАҢА ҒИМАРАТ" at={10} y={640} size={42} spacing={8} weight={700} />
    <Line text="салуға келісім алынды" at={L(at, A('l4', 'келісім'))} y={710} size={34} italic font="title" color={COLORS.gold} />
  </>
));
add('l5', lead(S('l5')), 'zoom', (at) => (
  <>
    <Still k="today/03_kok_formada_tulary" dim={0.55} />
    <Slam text="25 ҚАЗАН" at={L(at, A('l5', '25') - 0.1)} size={170} spacing={8} y={440} />
    <Slam text="2008" at={L(at, A('l5', '2008–2009') - 0.1)} size={110} spacing={14} y={610} gold={false} font="body" weight={800} />
    <Line text="ЖАҢА МЕКТЕП ҒИМАРАТЫ АШЫЛДЫ" at={L(at, A('l5', 'ашылады.') - 0.6)} y={740} size={38} spacing={8} weight={700} color={COLORS.gold} />
  </>
));
add('l6', lead(S('l6')), 'whip', () => <LeaderCard k={hasPhoto('leaders/uash_boribekov') ? 'leaders/uash_boribekov' : null} monogram="БУ" name={'Бөрібеков\nУәш'} years="1997–2001" nameAt={4} />);
add('l7', lead(S('l7')), 'whip', () => <LeaderCard k="leaders/abzal_tagaev" monogram="ТА" name={'Тағаев\nАбзал'} years="2011–2022" nameAt={4} />);
add('l8', lead(S('l8')), 'whip', () => <LeaderCard k={hasPhoto('leaders/balzhan_duren') ? 'leaders/balzhan_duren' : null} monogram="ДБ" name={'Дүрен\nБалжан'} years="2022–2024" nameAt={4} />);
add('l9', lead(S('l9')), 'flash', (at) => (
  <LeaderCard
    k={hasPhoto('leaders/bauyrzhan_abdraimov') ? 'leaders/bauyrzhan_abdraimov' : null}
    monogram="АБ"
    role="ҚАЗІРГІ МЕКТЕП ДИРЕКТОРЫ"
    name={'Абдраимов\nБауыржан'}
    years="2025–2026 оқу жылынан"
    extra="Әбдімутәліпұлы"
    nameAt={L(at, S('l10')) - 4}
  />
));

// ───────────────────────── 5. ҒИМАРАТ ─────────────────────────
add('b1', lead(S('b1')), 'zoom', (at) => <BeforeAfter wipeAt={L(at, A('b2', 'күрделі') - 0.5)} beforeLabel="2008" afterLabel="2026" afterIsBlueprint={building.afterIsBlueprint} />, '5 · Ғимарат');
add('b3', lead(S('b3')), 'flash', (at) => (
  <>
    <Still k="achievements/a02_balalar_zhyly_2022" place="right" />
    <Credits
      side="left"
      width={640}
      lines={[
        {t: '2026 · күрделі жөндеу', at: 2, small: true},
        {t: 'Заманауи ғимарат', at: L(at, A('b3', 'заманауи')), big: true},
        {t: 'Балалар бүгін осында білім алуда', at: L(at, A('b3', 'заманауи') + 0.8)},
      ]}
    />
  </>
));

// ───────────────────────── 6. ЖЕТІСТІКТЕР ─────────────────────────
add('a0', lead(S('a0')), 'zoom', (at) => (
  <>
    <Collage
      seed="c2"
      dim={0.7}
      stagger={2}
      ks={['achievements/a01_medaldar_tusti_qabyrga', 'achievements/a08_qyz_diplommen', 'sport/abdanbek_medaldar', 'achievements/a06_samruk_konkurs', 'umenova/01_maqala_kolik', 'achievements/a09_ul_diplommen', 'arystanbai/01_golden_dream', 'achievements/a12_ozhuran_aldynda', 'sport/abdanbek_qazaq_kuresi_belbeu', 'achievements/a11_medaldar_tu_aldynda']}
    />
    <Slam text="БИІК БЕЛЕСТЕР" at={L(at, A('a0', 'ұстаздары') - 0.4)} size={110} spacing={8} y={510} />
    <Line text="ҰСТАЗДАР МЕН ТҮЛЕКТЕРДІҢ ЖЕТІСТІКТЕРІ" at={L(at, A('a0', 'түлектері'))} y={615} size={30} spacing={6} weight={600} />
  </>
), '6 · Жетістіктер');

// Дауыстан кейінгі монтаж: фортепиано доптарына (beat) кесіледі; beats — кадр ұзақтығы
type M = {el: () => React.ReactNode; tr: Tr; beats: number; label?: string};
const montage: M[] = [
  {beats: 2, tr: 'flash', label: '7 · Жетістіктер монтажы', el: () => (<><Still k="umenova/01_maqala_kolik" place="left" /><Credits side="right" width={720} lines={[{t: 'Еліміздің ұстазы', at: 2, small: true}, {t: 'Шарипа Үменова', at: 4, big: true}, {t: '«Көшбасшы педагог – 2021» жеңімпазы', at: 10}]} /></>)},
  {beats: 2, tr: 'glitch', el: () => (<><Still k="umenova/02_altynsarin_kualik" /><Caption title="«Ы. Алтынсарин» төсбелгісі" sub="2024 жыл" at={3} /></>)},
  {beats: 2, tr: 'zoom', el: () => (<><Still k="arystanbai/01_golden_dream" place="left" /><Credits side="right" width={720} lines={[{t: 'Мектеп түлегі · вокал', at: 2, small: true}, {t: 'Нұрғиса Арыстанбай', at: 4, big: true}, {t: '«Golden Dream» халықаралық фестивалі, Болгария', at: 10}]} /></>)},
  {
    beats: 4,
    tr: 'shake',
    label: 'Н. Райыс',
    el: () => (
      <>
        <Still k="rais/01_boks" mode="framed" place="left" />
        <Credits
          side="right"
          width={760}
          lines={[
            {t: 'Қазақстан мақтанышы · бокс', at: 2, small: true},
            {t: 'Райыс Нұрқанат', at: 4, big: true},
            {t: 'Нұрлыбекұлы', at: 7, gold: true},
            {t: 'Қазақстанның бірнеше дүркін чемпионы', at: 14},
            {t: 'Азия ойындарының күміс жүлдегері', at: 22},
            {t: 'Әлем чемпионатына қатысушы', at: 30},
            {t: '«Странджа» кубогы — кіші әлем чемпионатының жүлдегері', at: 38},
            {t: 'Кәсіпқой бокста елеулі жетістіктер', at: 46},
          ]}
        />
      </>
    ),
  },
  {beats: 2, tr: 'flash', el: () => (<><Still k="sport/abdanbek_qazaq_kuresi_belbeu" place="left" /><Credits side="right" width={720} lines={[{t: 'Мектеп түлегі · белбеу күресі', at: 2, small: true}, {t: 'Абданбек Жалғасбек', at: 4, big: true}, {t: '«Азия балалары» ойындарының жеңімпазы · Якутск, 55 кг', at: 10}]} /></>)},
  {beats: 2, tr: 'whip', el: () => (<><Still k="sport/abdanbek_medaldar" place="right" /><Credits side="left" width={640} lines={[{t: '2024 қорытындысы', at: 2, small: true}, {t: '«Жылдың үздік спортшысы»', at: 4, big: true}, {t: 'Жаттықтырушысы — Жандәулет Кожабеков', at: 10}]} /></>)},
  {beats: 2, tr: 'glitch', el: () => (<><Still k="sport/abdanbek_tu_instagram" /><Caption title="Абданбек Жалғасбек" sub="Қазақстан туымен" at={3} /></>)},
  {beats: 2, tr: 'shake', el: () => (<><Split ks={['sport/b1_chempiondar_belbeumen', 'sport/b2_kubokpen']} /><Caption title="Чемпиондар — мектеп мақтанышы" at={3} /></>)},
  {beats: 2, tr: 'flash', el: () => (<><Still k="sport/b3_sportshylar_tobyi" /><Caption title="Қазақ күресі · бокс · каратэ" sub="медальдар мен чемпиондық белбеулер" at={3} /></>)},
  {beats: 3, tr: 'zoom', el: () => (<><VideoFramed src="video/medal_ul.mp4" startFromSec={2} /><Caption title="Жас чемпиондар" sub="Тәуелсіз Қазақстан — мақтанышымыз!" at={6} side="right" /></>)},
  {beats: 2, tr: 'glitch', el: () => <Split ks={['achievements/a08_qyz_diplommen', 'achievements/a09_ul_diplommen', 'achievements/a06_samruk_konkurs']} />},
  {beats: 2, tr: 'flash', el: () => (<><Still k="achievements/a01_medaldar_tusti_qabyrga" /><Caption title="Жеңістер шежіресі" sub="облыстық, республикалық, халықаралық" at={3} /></>)},
  {beats: 2, tr: 'zoom', el: () => (<><Split ks={['achievements/a05_zhenimpazdar_kubokpen', 'achievements/a03_respublikalyq_konkurs', 'achievements/a12_ozhuran_aldynda']} /><GoldFrame /></>)},
];
{
  let b = 0;
  montage.forEach((m, i) => {
    add(`m${i + 1}`, MONTAGE_START_SEC + b * BEAT_SEC, m.tr, m.el, m.label);
    b += m.beats;
  });
  if (b !== MONTAGE_BEATS) throw new Error(`Монтаж доптары ${b} ≠ config.MONTAGE_BEATS ${MONTAGE_BEATS}`);
}

// ───────────────────────── 8. ФИНАЛ ─────────────────────────
add('fin', FINALE_START_SEC, 'flash', () => <FinaleCard dur={sec(FINALE_SEC)} />, '8 · Финал');

export const SHOTS: ShotDef[] = spec.map((s) => ({...s, el: <AbsoluteFill>{s.el(s.at)}</AbsoluteFill>}));
