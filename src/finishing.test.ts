import { describe, expect, it } from 'vitest';
import {
  createFinishingProject,
  createFinishingRoom,
  createFinishingWork,
  deriveFinishingRoomAreas,
  finishingSectionAdvanceBlock,
  FINISHING_PACKAGE_ROOMS,
  finishingPackageFitsRoom,
  finishingPackagesForRoomTypes,
  finishingSectionReachBlock,
  frameProfileLengthM,
  jointTapeLengthM,
  type FinishingProject,
} from './finishing';

describe('deriveFinishingRoomAreas', () => {
  it('derives floor, walls, and perimeter from dimensions', () => {
    const room = deriveFinishingRoomAreas({
      ...createFinishingRoom('living', 'ru'),
      lengthM: 5,
      widthM: 7,
      heightM: 2.8,
      openingsAreaM2: 5,
    });
    expect(room.floorAreaM2).toBe(35);
    expect(room.ceilingAreaM2).toBe(35);
    expect(room.perimeterM).toBe(24);
    expect(room.wallAreaM2).toBe(62.2);
  });

  it('estimates drywall joint tape from 1.2 m boards', () => {
    const room = deriveFinishingRoomAreas({
      ...createFinishingRoom('living', 'ru'),
      lengthM: 5,
      widthM: 7,
      heightM: 2.8,
    });
    expect(jointTapeLengthM(room, 'ceiling')).toBe(77);
    expect(jointTapeLengthM(room, 'walls')).toBe(104);
  });

  it('estimates metal frame profiles for a ceiling and for walls', () => {
    const room = deriveFinishingRoomAreas({
      ...createFinishingRoom('living', 'ru'),
      lengthM: 5,
      widthM: 7,
      heightM: 2.8,
    });
    expect(frameProfileLengthM(room, 'ceiling')).toBe(115);
    expect(frameProfileLengthM(room, 'walls')).toBe(160);
  });
});

describe('finishing package rooms', () => {
  it('hides the bathroom set in a bedroom and keeps it in a bathroom', () => {
    expect(finishingPackageFitsRoom(FINISHING_PACKAGE_ROOMS.bathroom, 'bedroom')).toBe(false);
    expect(finishingPackageFitsRoom(FINISHING_PACKAGE_ROOMS.bathroom, 'bathroom')).toBe(true);
    expect(finishingPackageFitsRoom(FINISHING_PACKAGE_ROOMS.laminate, 'bathroom')).toBe(false);
    expect(finishingPackageFitsRoom(FINISHING_PACKAGE_ROOMS.parquet, 'kitchen')).toBe(false);
    expect(finishingPackageFitsRoom(undefined, 'bedroom')).toBe(true);
  });

  it('keeps a package only when every selected room can take it', () => {
    const packages = [
      { key: 'bathroom', rooms: FINISHING_PACKAGE_ROOMS.bathroom },
      { key: 'paint' },
    ];
    expect(finishingPackagesForRoomTypes(packages, ['bedroom', 'bathroom']).map((pkg) => pkg.key)).toEqual(['paint']);
    expect(finishingPackagesForRoomTypes(packages, ['other']).map((pkg) => pkg.key)).toEqual(['bathroom', 'paint']);
  });
});

describe('finishing sections', () => {
  it('blocks step 2 without measurable room', () => {
    const project = createFinishingProject('ru');
    project.rooms = [{ ...createFinishingRoom('living', 'ru'), lengthM: 0, widthM: 0, floorAreaM2: 0, wallAreaM2: 0 }];
    expect(finishingSectionAdvanceBlock(project, 2, true)).toMatch(/размер|dimensiun/i);
  });

  it('blocks step 4 without billable works', () => {
    const project = createFinishingProject('ru');
    project.rooms[0]!.floorAreaM2 = 12;
    expect(finishingSectionAdvanceBlock(project, 4, true)).toMatch(/работ|lucr/i);
  });

  it('allows reaching review when ready', () => {
    const project: FinishingProject = createFinishingProject('ru');
    project.rooms[0]!.floorAreaM2 = 20;
    project.rooms[0]!.works = [{ ...createFinishingWork('paint', 20, 'walls') }];
    expect(finishingSectionAdvanceBlock(project, 4, true)).toBeUndefined();
    expect(finishingSectionReachBlock(project, 1, 5, true)).toBeUndefined();
  });
});
