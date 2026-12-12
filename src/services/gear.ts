import { get } from './api';

export type GearOption = {
  id: string;
  board: {
    type: string;
    lengthIn: [number, number];
    volumeL: [number, number];
    why: string;
  };
  fins: { key: string; setup: string; why: string };
  leash: { lengthFt: number; cord: string; why: string };
};

export type GearRecommendation = {
  skill: string;
  options: GearOption[];
};

// Shape the API sends (snake_case)
type ApiGearOption = {
  id: string;
  board: {
    type: string;
    length_in: [number, number];
    volume_l: [number, number];
    why: string;
  };
  fins: { key: string; setup: string; why: string };
  leash: { length_ft: number; cord: string; why: string };
};

type ApiGearRecommendation = {
  skill: string;
  options: ApiGearOption[];
};

export async function getGearRecommendation(
  token: string,
): Promise<GearRecommendation> {
  const data = await get<ApiGearRecommendation>('/gear/recommendation', token);

  return {
    skill: data.skill,
    options: data.options.map((o) => ({
      id: o.id,
      board: {
        type: o.board.type,
        lengthIn: o.board.length_in,
        volumeL: o.board.volume_l,
        why: o.board.why,
      },
      fins: o.fins,
      leash: {
        lengthFt: o.leash.length_ft,
        cord: o.leash.cord,
        why: o.leash.why,
      },
    })),
  };
}