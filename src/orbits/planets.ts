import { place } from '@/orbits/kepler';

/** An element at J2000 and its rate per Julian century. */
type Element = [number, number];

/**
 * JPL "Approximate Positions of the Planets" (E. M. Standish), Table
 * 2a: valid 3000 BC – 3000 AD. Degrees and AU; L is the mean
 * longitude, peri the longitude of perihelion, node the longitude of
 * the ascending node. Earth is the Earth–Moon barycentre.
 */
export type Elements = {
  a: Element;
  e: Element;
  I: Element;
  L: Element;
  peri: Element;
  node: Element;
  /** Table 2b's extra terms for Jupiter … Neptune: b, c, s, f. */
  extra?: [number, number, number, number];
};

export type Planet = {
  id: string;
  name: string;
  kind: 'rocky planet' | 'gas giant' | 'ice giant';
  color: string;
  /** The ball's radius on screen, px: sizes are exaggerated. */
  size: number;
  ring?: boolean;
  elements: Elements;
};

export const PLANETS: Planet[] = [
  {
    id: 'mercury',
    name: 'Mercury',
    kind: 'rocky planet',
    color: '#B8B2A7',
    size: 3,
    elements: {
      a: [0.38709843, 0],
      e: [0.20563661, 0.00002123],
      I: [7.00559432, -0.00590158],
      L: [252.25166724, 149472.67486623],
      peri: [77.45771895, 0.15940013],
      node: [48.33961819, -0.12214182],
    },
  },
  {
    id: 'venus',
    name: 'Venus',
    kind: 'rocky planet',
    color: '#EBCB8B',
    size: 4.5,
    elements: {
      a: [0.72332102, -0.00000026],
      e: [0.00676399, -0.00005107],
      I: [3.39777545, 0.00043494],
      L: [181.9797085, 58517.8156026],
      peri: [131.76755713, 0.05679648],
      node: [76.67261496, -0.27274174],
    },
  },
  {
    id: 'earth',
    name: 'Earth',
    kind: 'rocky planet',
    color: '#4FA3FF',
    size: 4.6,
    elements: {
      a: [1.00000018, -0.00000003],
      e: [0.01673163, -0.00003661],
      I: [-0.00054346, -0.01337178],
      L: [100.46691572, 35999.37306329],
      peri: [102.93005885, 0.3179526],
      node: [-5.11260389, -0.24123856],
    },
  },
  {
    id: 'mars',
    name: 'Mars',
    kind: 'rocky planet',
    color: '#E8603C',
    size: 3.8,
    elements: {
      a: [1.52371243, 0.00000097],
      e: [0.09336511, 0.00009149],
      I: [1.85181869, -0.00724757],
      L: [-4.56813164, 19140.29934243],
      peri: [-23.91744784, 0.45223625],
      node: [49.71320984, -0.26852431],
    },
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    kind: 'gas giant',
    color: '#D9A877',
    size: 9,
    elements: {
      a: [5.20248019, -0.00002864],
      e: [0.0485359, 0.00018026],
      I: [1.29861416, -0.00322699],
      L: [34.33479152, 3034.90371757],
      peri: [14.27495244, 0.18199196],
      node: [100.29282654, 0.13024619],
      extra: [-0.00012452, 0.0606406, -0.35635438, 38.35125],
    },
  },
  {
    id: 'saturn',
    name: 'Saturn',
    kind: 'gas giant',
    color: '#E9D18F',
    size: 7.5,
    ring: true,
    elements: {
      a: [9.54149883, -0.00003065],
      e: [0.05550825, -0.00032044],
      I: [2.49424102, 0.00451969],
      L: [50.07571329, 1222.11494724],
      peri: [92.86136063, 0.54179478],
      node: [113.63998702, -0.25015002],
      extra: [0.00025899, -0.13434469, 0.87320147, 38.35125],
    },
  },
  {
    id: 'uranus',
    name: 'Uranus',
    kind: 'ice giant',
    color: '#8FE6EA',
    size: 6,
    elements: {
      a: [19.18797948, -0.00020455],
      e: [0.0468574, -0.0000155],
      I: [0.77298127, -0.00180155],
      L: [314.20276625, 428.49512595],
      peri: [172.43404441, 0.09266985],
      node: [73.96250215, 0.05739699],
      extra: [0.00058331, -0.97731848, 0.17689245, 7.67025],
    },
  },
  {
    id: 'neptune',
    name: 'Neptune',
    kind: 'ice giant',
    color: '#5B7CFF',
    size: 6,
    elements: {
      a: [30.06952752, 0.00006447],
      e: [0.00895439, 0.00000818],
      I: [1.7700552, 0.000224],
      L: [304.22289287, 218.46515314],
      peri: [46.68158724, 0.01009938],
      node: [131.78635853, -0.00606302],
      extra: [-0.00041348, 0.68346318, -0.10162547, 7.67025],
    },
  },
];

export const EARTH = 2;

/** The mean anomaly (degrees) on a day: how far round since perihelion. */
export function meanAnomaly(elements: Elements, day: number) {
  'worklet';
  const T = day / 36525;
  const at = (element: Element) => element[0] + element[1] * T;
  let M = at(elements.L) - at(elements.peri);
  if (elements.extra) {
    const [b, c, s, f] = elements.extra;
    const fT = (f * T * Math.PI) / 180;
    M += b * T * T + c * Math.cos(fT) + s * Math.sin(fT);
  }
  return M;
}

/** The planet's heliocentric position (AU) on a day since J2000. */
export function planetAt(elements: Elements, day: number) {
  'worklet';
  const T = day / 36525;
  const at = (element: Element) => element[0] + element[1] * T;
  const peri = at(elements.peri);
  const node = at(elements.node);
  const M = meanAnomaly(elements, day);
  const e = at(elements.e);
  return place(at(elements.a), e, at(elements.I), node, peri - node, M);
}

/** Days for one orbit, from the rate of the mean longitude. */
export function period(elements: Elements) {
  return (360 / elements.L[1]) * 36525;
}
