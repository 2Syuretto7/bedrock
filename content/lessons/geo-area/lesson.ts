import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "geo-area",
  title: "Area and circles",
  dek: "Work out the areas of triangles, parallelograms and trapezia from the area of a rectangle, and of shapes built from them, then the circumference and area of a circle, and the arc and area of a slice of one.",
  minutes: 50,
  teaches: [
    {
      id: "geo.area",
      title: "The areas of rectangles, triangles, parallelograms and trapezia, and of shapes made from them",
    },
    {
      id: "geo.circles",
      title: "The circumference and area of a circle, and the arc length and area of a sector",
    },
  ],
  requires: ["geo.angles", "alg.rearrange"],
  revisits: ["geo.polygons", "num.fraction-multiply", "alg.factorise"],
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
  ],
});
