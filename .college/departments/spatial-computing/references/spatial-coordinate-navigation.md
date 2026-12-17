# Coordinate Navigation -- Deep Reference

Deep tier for `spatial-coordinate-navigation`, the Spatial Computing department's entry point. `CollegeLoader.loadDeep('spatial-computing', 'spatial-coordinate-navigation')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

Minecraft uses a right-handed coordinate system. X increases east, Z increases south and Y increases up. The F3 debug screen shows your XYZ position as decimal block coordinates and your facing direction (north, south, east or west).

A few fixed values anchor the frame. The default spawn point is near 0, 64, 0. Y=64 is sea level, diamond ore is most common deep underground, near the bottom of the world (the exact levels changed with the 1.18 terrain update), and clouds appear at Y=192. The world is divided into chunks, 16x16 block columns whose boundaries fall at multiples of 16 on the X and Z axes.

Coordinates also carry across dimensions and into bookmarks. Nether coordinates are at 1:8 scale: traveling 1 block in the Nether equals 8 blocks in the Overworld. Waypoint systems keep coordinate bookmarks, such as "iron mine at -234, 12, 891". Understanding coordinates enables precise builds and reliable navigation.

## Worked example: reading a waypoint (`spatial-coordinate-navigation`)

Take the College's own bookmark, "iron mine at -234, 12, 891", and read it one axis at a time:

| Axis | Value | Reading |
|------|-------|---------|
| X | -234 | X increases east, so this is 234 blocks west of X = 0 |
| Y | 12 | 52 blocks below sea level (Y=64) |
| Z | 891 | Z increases south, so this is 891 blocks south of Z = 0 |

Two more readings follow from the rules above:

1. **Chunk.** Boundaries fall at multiples of 16, so X = -234 lies between the boundaries at -240 and -224, and Z = 891 lies between 880 and 896.
2. **Nether travel.** At 1:8, the 234 blocks west and 891 blocks south shrink to 234/8 = 29.25 and 891/8 = 111.375 blocks of Nether travel.

Spawn is near 0, 64, 0, so these distances from X = 0 and Z = 0 are also roughly the distances from spawn.

## Where the same reasoning reappears

- **`spatial-reasoning-3d`**: 3D spatial reasoning requires an internalized understanding of the X/Y/Z frame. A multi-floor build keeps column alignment consistent across Y levels, and mirror symmetry is stated in coordinates: a feature at X=5 has its mirror at X=-5 relative to the center, which takes careful block counting.
- **`math-coordinate-geometry`** (math): Minecraft coordinates directly implement 3D Cartesian geometry. The coordinate plane bridges algebra and geometry by assigning number pairs to every point, and its key ideas include distance, slope and midpoint.

## Common mistakes

- **Carrying Overworld numbers into the Nether.** Nether coordinates are at 1:8 scale, so a distance measured in one dimension has to be rescaled before it is used in the other.
- **Mirroring about the wrong point.** A feature at X=5 mirrors to X=-5 only relative to the center of the build, and the College flags this as needing careful block counting.

## Cross-References

- spatial-reasoning-3d
- math-coordinate-geometry
