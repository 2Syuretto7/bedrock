import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "opt-adaptive",
  title: "Adaptive methods",
  dek: "One learning rate cannot suit weights whose gradients differ a thousandfold. Adaptive methods divide each weight's step by the size of its own past gradients, so the units a feature is measured in stop mattering. Build Adam from its two running means, see why it needs bias correction, and learn why weight decay has to be done apart, as AdamW does.",
  minutes: 50,
  teaches: [
    {
      id: "opt.adagrad-rmsprop",
      title:
        "AdaGrad and RMSProp: a step size for each weight from its past squared gradients, why the scale of a gradient stops mattering, and a sum that never forgets against a running mean that does",
    },
    {
      id: "opt.adam",
      title:
        "Adam: running means of the gradient and of its square, bias correction, the length of a step, and the memory it takes",
    },
    {
      id: "opt.adamw",
      title:
        "AdamW: weight decay equals an L2 penalty for plain descent but not for Adam, so the decay is taken out of the gradient and applied apart",
    },
  ],
  requires: ["opt.momentum", "opt.sgd", "mv.conditioning", "prob.expectation"],
  revisits: [
    "opt.sgd-noise",
    "opt.lr-schedules",
    "opt.smoothness",
    "opt.nesterov",
    "prob.linearity",
    "seq.geometric-sum",
    "seq.sigma",
    "ex.natural-log",
  ],
  links: [
    {
      type: "applies",
      from: "opt.momentum",
      to: "opt.adam",
      note: "Adam's top half is a velocity: a running mean of gradients, so directions that keep flipping cancel.",
    },
    {
      type: "contrasts",
      from: "opt.adam",
      to: "opt.adamw",
      note: "The same penalty does different things: inside Adam's gradient it is rescaled away, and outside it shrinks every weight by the same factor.",
    },
  ],
});
