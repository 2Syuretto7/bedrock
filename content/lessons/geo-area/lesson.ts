import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "geo-area",
  title: "Area, circles and volume",
  dek: "Work out the areas of triangles, parallelograms and trapezia from the area of a rectangle, then the circumference and area of a circle and of a slice of one, and last the space inside a solid and the area of its surface: prisms and cylinders, cones and spheres.",
  minutes: 60,
  teaches: [
    {
      id: "geo.area",
      title: "The areas of rectangles, triangles, parallelograms and trapezia, and of shapes made from them",
    },
    {
      id: "geo.circles",
      title: "The circumference and area of a circle, and the arc length and area of a sector",
    },
    {
      id: "geo.volume",
      title: "The volume and surface area of prisms, cylinders, pyramids, cones and spheres",
    },
  ],
  requires: ["geo.angles", "alg.rearrange"],
  revisits: ["geo.polygons", "num.fraction-multiply", "alg.factorise", "ex.laws", "ex.roots"],
  links: [
    {
      type: "applies",
      from: "geo.angles",
      to: "geo.circles",
      note: "A sector whose angle at the centre is 60° is 60/360 of the circle, because the angles round the centre make a full turn of 360°.",
    },
    {
      type: "applies",
      from: "alg.rearrange",
      to: "geo.circles",
      note: "Finding a radius from a circumference or an area rearranges the formula to make r its subject, as in r = C/2π.",
    },
    {
      type: "applies",
      from: "geo.area",
      to: "geo.circles",
      note: "The area of a circle is found by cutting it into thin slices that fit together into a shape close to a rectangle.",
    },
    {
      type: "applies",
      from: "geo.area",
      to: "geo.volume",
      note: "A prism's volume is the area of its cross-section times its length, so every formula for an area gives one for a volume.",
    },
    {
      type: "applies",
      from: "geo.circles",
      to: "geo.volume",
      note: "A cone's curved surface unrolls into a sector whose arc is the circle round the cone's base, and the sector's area gives πrl.",
    },
  ],
});
