import { pick, type Random } from '../random/random.ts';

// Nomes inventados. As combinações que existem no catálogo real são descartadas por quem usa.

interface NamePool {
  country: string;
  men: readonly string[];
  women: readonly string[];
  last: readonly string[];
}

const words = (text: string) => text.split(' ');

const BRAZIL: NamePool = {
  country: 'Brasil',
  men: words('Adenilson Cleiton Dagoberto Edivaldo Genivaldo Jeferson Josué Laércio Marcílio Nivaldo Robério Tadeu Uélton Valdemir Wanderson Zaqueu'),
  women: words('Aparecida Cleide Edilene Gislaine Ivonete Jucélia Lindalva Marinalva Neusa Rosilene Sueli Valdirene'),
  last: words('Bragança Cajazeira Carnaúba Figueira Jatobá Lamego Macaíba Mourão Pitanga Quaresma Sapucaia Tavares Umbuzeiro Vilarim Xavier Zanella'),
};
const POOLS: readonly NamePool[] = [
  BRAZIL,
  {
    country: 'Estados Unidos',
    men: words('Bradley Clint Dale Emmett Garrett Harlan Judd Rusty Travis Wade'),
    women: words('Abby Darlene Joleen Kendra Marcy Paige Rhonda Shelby'),
    last: words('Ashcombe Birchfield Colburn Drayton Hargrove Lockridge Pruitt Sandlin Thackery Whitlow'),
  },
  {
    country: 'México',
    men: words('Abundio Celestino Efraín Fidel Heriberto Leobardo Porfirio Refugio'),
    women: words('Azucena Citlali Esperanza Graciela Maricela Rocío Yolanda'),
    last: words('Arriaga Bustamante Cisneros Escamilla Montemayor Olvera Tejeda Zepeda'),
  },
  {
    country: 'Reino Unido',
    men: words('Alfie Barnaby Declan Gareth Nigel Rhys Stuart Trevor'),
    women: words('Beatrix Gemma Imogen Moira Philippa Tamsin'),
    last: words('Bramley Cotterill Fairhurst Hollis Kettering Pemberton Thistlewood Wainwright'),
  },
  {
    country: 'Rússia',
    men: words('Anatoly Bogdan Gennady Ilya Kirill Matvei Rodion Zakhar'),
    women: words('Alyona Darya Galina Ksenia Lyudmila Zoya'),
    last: words('Belinsky Dorokh Kalashny Lebedko Morozenko Ryabko Sokolenko Vetrenko'),
  },
  {
    country: 'Japão',
    men: words('Daigo Genta Hayato Junpei Kohei Masato Ryohei Tetsuo'),
    women: words('Akari Chihiro Haruka Kaede Natsuki Tomoko'),
    last: words('Amamiya Fujisaki Hoshikawa Kurobane Minazuki Shirogane Tachikawa Yukimura'),
  },
];

export const NICKNAMES = [
  'Marreta', 'Paçoca', 'Trator', 'Curto-Circuito', 'Pé de Mesa', 'Rolo Compressor', 'Trovão', 'Cimento',
  'Canivete', 'Carrapato', 'Sem Freio', 'Fio Desencapado', 'Caçamba', 'Pancada Seca', 'Tijolo', 'Britadeira',
  'Porteira', 'Lombada', 'Mola', 'Ventania', 'Casca Grossa', 'Pavio Curto', 'Muralha', 'Enxada',
] as const;

/** Metade vem do país do jogador; sem nomes para ele, do Brasil, que é a casa da liga regional. */
export function inventName(random: Random, isWoman: boolean, homeCountry: string): { name: string; country: string } {
  const home = POOLS.find(({ country }) => country === homeCountry) ?? BRAZIL;
  const pool = random() < 0.5 ? home : pick(random, POOLS);
  return { name: `${pick(random, isWoman ? pool.women : pool.men)} ${pick(random, pool.last)}`, country: pool.country };
}
