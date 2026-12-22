import type { CapstoneSpec, WrittenPart } from "./types";

const STORING: WrittenPart = {
  id: "storing-numbers",
  title: "What a format can hold, and what it does with the rest",
  prompt:
    "A binary format has a sign bit, some bits of exponent and $f$ bits of fraction. Its precision is $p = f + 1$, and it rounds to the nearest number it has, with ties to even. In fp16 there are 5 bits of exponent and $f = 10$. (i) Say which number a normal pattern of fp16 stands for. Find its largest finite number, its smallest normal number and its smallest number above 0. (ii) Prove that a real number $x$ between the smallest normal number and the largest is stored as $x(1 + \\delta)$ with $|\\delta| \\le 2^{-p}$. (iii) Find, with proof, the smallest positive whole number that a format of precision $p$ cannot store exactly, if its range is wide enough. A counter in fp16 starts at 0, and 1 is added to it again and again. Where does it stop, and why there? (iv) Let $x \\ne y$ be finite numbers of a format that has subnormals. Prove that the stored value of $x - y$ is not 0. Then show with two numbers of fp16 that this fails if everything below the smallest normal number is replaced by 0. (v) Let $x = 60000$ in fp16. What are $x + x$, $(x + x) - x$ and $(x + x) - (x + x)$? How does a program find the last of these with one comparison?",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "A normal pattern stands for (−1)^s · 1.fraction · 2^(E − 15), with E from 1 to 30. The largest is (2 − 2^(−10)) · 2^15 = 65504, the smallest normal 2^(−14), about 6.1 × 10^(−5), and the smallest above 0 the subnormal 2^(−24), about 6.0 × 10^(−8).",
        concepts: ["nm.ieee754", "nm.formats"],
      },
      {
        criterion: "justified",
        guide:
          "(ii) For 2^k ≤ |x| < 2^(k+1) neighbours are 2^(k−f) apart, so the error is at most 2^(k−p), then divide by |x| ≥ 2^k. (iii) Whole numbers up to 2^p fit in p bits; 2^p + 1 lies between 2^p and 2^p + 2, which are neighbours. (iv) Every finite number is a whole multiple of the smallest subnormal, and so is x − y. Score 1 for one step asserted without its reason or one slip in arithmetic.",
        concepts: ["nm.rounding", "nm.ieee754"],
      },
      {
        criterion: "strategy",
        guide:
          "Works with the gap between neighbours in one power of two in (ii) and (iii), and with one common unit for the whole format in (iv), rather than with examples.",
        concepts: ["nm.rounding", "nm.special-values"],
      },
      {
        criterion: "conclusion",
        guide:
          "The first missing whole number is 2^p + 1, which is 2049 in fp16, and the counter stays at 2048 because 2049 is a tie that goes to even. A right example for (iv), such as 1.5 · 2^(−14) and 2^(−14). Infinity, infinity and NaN, found by v ≠ v.",
        concepts: ["nm.rounding", "nm.special-values"],
      },
    ],
  },
  solution: [
    "(i) With sign bit $s$, exponent bits read as $E$ and fraction bits $b_1 \\dots b_{10}$, a normal pattern has $1 \\le E \\le 30$ and stands for $(-1)^s \\cdot (1.b_1 \\dots b_{10})_2 \\cdot 2^{E - 15}$. The largest is $(2 - 2^{-10}) \\cdot 2^{15} = 65504$ and the smallest normal one $2^{1 - 15} = 2^{-14} \\approx 6.1 \\times 10^{-5}$. For $E = 0$ the leading 1 becomes a 0 and the exponent stays at $-14$, so the smallest above 0 is $2^{-10} \\cdot 2^{-14} = 2^{-24} \\approx 6.0 \\times 10^{-8}$.",
    "(ii) Let $2^k \\le |x| < 2^{k+1}$. The numbers of the format from $2^k$ to $2^{k+1}$ are $2^{k-f}$ apart, and both ends are among them. So the nearest one is at most half a gap away, which is $2^{k-f-1} = 2^{k-p}$. Divide by $|x| \\ge 2^k$: the relative error $|\\delta|$ is at most $2^{-p}$.",
    "(iii) It is $2^p + 1$. A whole number below $2^p$ has at most $p$ binary digits, and these fit into the leading 1 and the fraction. $2^p$ itself is a power of two. From $2^p$ to $2^{p+1}$ the gap is $2^{p-f} = 2$, so the neighbour of $2^p$ is $2^p + 2$, and $2^p + 1$ lies between them.",
    "In fp16 $p = 11$. The counter is exact up to 2048. Then $2048 + 1 = 2049$ lies half-way between 2048 and 2050, and the tie goes to the one whose last bit is 0, which is 2048. So every further step gives 2048 again.",
    "(iv) Let $s$ be the smallest number above 0 of the format. Every finite number of the format is a whole multiple of $s$: the subnormals are the first multiples, and from there on the gaps are $s$ times powers of two. So $x - y$ is a whole multiple of $s$, and not 0, and $|x - y| \\ge s$. Since $s$ is itself a number of the format, rounding to the nearest cannot take $|x - y|$ below it. The stored value is not 0.",
    "Take $x = 1.5 \\cdot 2^{-14}$ and $y = 2^{-14}$. Both are normal. Their difference is $2^{-15}$, which is below the smallest normal number. If such results are replaced by 0, then $x - y$ is stored as 0 although $x \\ne y$.",
    "(v) $120000$ is far above 65504, so $x + x$ is infinity. Infinity less a finite number is infinity. Infinity less infinity has no sensible value and gives NaN. NaN is the only value that is not equal to itself, so `v != v` finds it.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) Value (−1)^s · 1.b₁…b₁₀ (binary) · 2^(E−15) for E = 1, …, 30. Largest: 1.1111111111₂ · 2^15 = 65504. Smallest normal 2^−14. Subnormals have 0.b₁…b₁₀ · 2^−14, so the smallest above 0 is 2^−24.",
        "(ii) Suppose 2^k ≤ |x| < 2^(k+1). There the format's numbers are spaced 2^(k−f), including both end points. The nearest is within half of that, 2^(k−f−1) = 2^(k−p). As |x| ≥ 2^k the relative error is ≤ 2^−p.",
        "(iii) All whole numbers below 2^p have at most p bits, so they are stored exactly, and 2^p is a power of two. Beyond 2^p the spacing is 2, so 2^p + 1 is missing. It is the first.",
        "In fp16 that is 2049. The counter reaches 2048, and 2048 + 1 is a tie between 2048 and 2050. The even fraction is that of 2048, so it stays there for ever.",
        "(iv) All finite numbers are multiples of the smallest subnormal s, since each spacing is s times a power of 2. So x − y = ms with m a non-zero whole number, and |x − y| ≥ s. s is in the format, so rounding to nearest gives something of size ≥ s.",
        "Without subnormals: x = 1.5 · 2^−14, y = 2^−14 differ by 2^−15, below 2^−14, which becomes 0.",
        "(v) x + x = ∞ since 120000 > 65504. ∞ − x = ∞. ∞ − ∞ = NaN. The test v != v is true only for NaN.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the multiples in the fourth part not explained",
      answer: [
        "(i) (−1)^s · 1.fraction · 2^(E−15). Largest 65504, smallest normal 2^−14 ≈ 6.1·10^−5, smallest subnormal 2^−24 ≈ 6·10^−8.",
        "(ii) Between 2^k and 2^(k+1) neighbours are 2^(k−f) apart, so the error is at most 2^(k−f−1), and relative to |x| ≥ 2^k at most 2^(−f−1) = 2^−p.",
        "(iii) Up to 2^p every whole number fits in p bits. After it the gap is 2, so 2^p + 1 is the first that cannot be stored. In fp16 the counter sticks at 2048: 2049 is a tie and goes to the even neighbour, 2048.",
        "(iv) x − y is at least the smallest subnormal, so it is not rounded to 0. If results below 2^−14 are set to 0, then 1.5·2^−14 − 2^−14 = 2^−15 gives 0.",
        "(v) Infinity, infinity, NaN. Test whether v equals itself.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "one gap for the whole format",
      answer: [
        "(i) A number is ± fraction · 2^exponent. The largest is 2^16 = 65536 and the smallest is 2^−14.",
        "(ii) The numbers of the format are 2^−f apart, so rounding is off by at most 2^−p, and that is the relative error.",
        "(iii) So all whole numbers can be stored up to the largest, 65504, and the first that cannot is 65505. The counter goes up to there and then becomes infinity.",
        "(iv) x and y are at least 2^−f apart, so the difference is never 0.",
        "(v) x + x = 65504, the largest number, so (x + x) − x = 5504 and the last is 0.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 1,
      failure: "unjustified-step",
    },
    {
      label: "infinity treated as a number",
      answer: [
        "(i) (−1)^s · 1.b · 2^(E−15), largest 65504, smallest normal 2^−14, smallest above 0 2^−24.",
        "(ii) For 2^k ≤ |x| < 2^(k+1) the gap is 2^(k−f), so the error is ≤ 2^(k−p) and the relative error ≤ 2^−p.",
        "(iii) Whole numbers up to 2^p have p bits or are a power of two, and 2^p + 1 falls in a gap of 2. In fp16 it is 2049, and the counter stops at 2048 since the tie goes to even.",
        "(iv) Every finite number is a multiple of the smallest subnormal s, so the difference of two different ones has size at least s, and s is not rounded to 0. With 1.5·2^−14 and 2^−14 the difference 2^−15 would be flushed to 0.",
        "(v) x + x is infinity, so (x + x) − x is infinity, and (x + x) − (x + x) = 0, because anything less itself is 0. A program finds it by comparing with 0.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 0 },
      failsAt: 5,
      failure: "unjustified-step",
    },
  ],
};

const SUMS: WrittenPart = {
  id: "differences-sums",
  title: "Digits lost in a difference, a logarithm and a long sum",
  prompt:
    "$u$ is the largest relative error of one rounding: $2^{-53}$ in fp64 and $2^{-24}$ in fp32. (i) $a \\ne b$ are known only as $\\hat a = a(1 + \\alpha)$ and $\\hat b = b(1 + \\beta)$, with $|\\alpha|, |\\beta| \\le u$. Prove that the relative error of $\\hat a - \\hat b$, even if the subtraction is exact, is at most $u\\frac{|a| + |b|}{|a - b|}$, and say when this is large. (ii) Show that $x - \\sqrt{x^2 - 1} = \\frac{1}{x + \\sqrt{x^2 - 1}}$ for $x \\ge 1$. Work out what fp64 gives for each side at $x = 10^8$, and compare with the truth. (iii) For $x_1, \\dots, x_n$ with largest value $m$ let $\\operatorname{LSE} = \\ln\\sum_i e^{x_i}$. Prove that $\\operatorname{LSE} = m + \\ln\\sum_i e^{x_i - m}$ and that $m \\le \\operatorname{LSE} \\le m + \\ln n$. Say why the second form cannot overflow, and find $\\operatorname{LSE}(1000, 1000, 998)$ to 3 decimal places. (iv) To first order in $u$, prove that adding $x_1, \\dots, x_n$ one after another gives an error of at most $(n - 1)u\\sum_i|x_i|$, and that for $n = 2^k$ adding in pairs, then pairs of pairs and so on, gives at most $ku\\sum_i|x_i|$. Compare the two for $2^{20}$ positive terms in fp32. (v) In fp32 one machine works out $(2^{24} + 1) + 1$ and another $2^{24} + (1 + 1)$. What does each get, and what does that mean for a training run spread over several machines? Show that Kahan's correction makes the first order right.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Relative error as error over the size of the truth; cancellation as the loss of leading digits when nearly equal numbers are subtracted; Kahan's method with its running total and its correction, (t − s) − y or the same with the other sign.",
        concepts: ["nm.cancellation", "nm.compensated-summation"],
      },
      {
        criterion: "justified",
        guide:
          "(i) The error is aα − bβ and the triangle inequality. (ii) Multiplies by the conjugate; 10^16 − 1 is a tie that rounds to 10^16, so the left side is 0 and the right 5 × 10^(−9). (iii) e^m taken out; the sum lies between 1 and n; 1000.759. (iv) Each addition brings one factor 1 + δ, and a term passes through at most n − 1 or exactly k of them. (v) 2^24 against 2^24 + 2. Score 1 for one step asserted without its reason or one slip in arithmetic.",
        concepts: ["nm.stable-formulas", "nm.log-sum-exp", "nm.summation", "nm.compensated-summation"],
      },
      {
        criterion: "strategy",
        guide:
          "Rewrites so that nothing cancels in (ii); takes out the largest term in (iii); follows one term through the additions and counts the roundings that touch it in (iv).",
        concepts: ["nm.stable-formulas", "nm.log-sum-exp", "nm.summation"],
      },
      {
        criterion: "conclusion",
        guide:
          "The bound is large when a and b nearly agree: the subtraction shows an error that was there already. In a row about 1/16 and in pairs about 10^(−6), relative to the sum. Rounded addition depends on the order, so a run on several machines can differ from run to run unless the order is fixed.",
        concepts: ["nm.cancellation", "nm.summation", "nm.reproducibility"],
      },
    ],
  },
  solution: [
    "(i) $\\hat a - \\hat b - (a - b) = a\\alpha - b\\beta$, and $|a\\alpha - b\\beta| \\le |a||\\alpha| + |b||\\beta| \\le u(|a| + |b|)$. Divide by $|a - b|$, the size of the truth. This is large when $a$ and $b$ are close together beside their own size. The subtraction adds nothing to the error. It takes away the leading digits that agree, and leaves the ones that were already wrong.",
    "(ii) $\\left(x - \\sqrt{x^2 - 1}\\right)\\left(x + \\sqrt{x^2 - 1}\\right) = x^2 - (x^2 - 1) = 1$, and the second factor is at least 1, so we may divide by it.",
    "At $x = 10^8$, $x^2 = 10^{16}$ is stored exactly. It lies between $2^{53}$ and $2^{54}$, where the numbers of fp64 are 2 apart, so $10^{16} - 1$ is a tie between $10^{16} - 2$ and $10^{16}$. As multiples of 2 they are $5 \\cdot 10^{15} - 1$, which is odd, and $5 \\cdot 10^{15}$, which is even, so it is rounded to $10^{16}$. The root is $10^8$, and the left side gives $10^8 - 10^8 = 0$. The right side gives $\\frac{1}{2 \\cdot 10^8} = 5 \\times 10^{-9}$. The truth is $5 \\times 10^{-9}$ to more than 16 digits. So the left has no right digit, and the right has all of them.",
    "(iii) $\\sum_i e^{x_i} = e^m\\sum_i e^{x_i - m}$, and the logarithm of a product is the sum of the logarithms. Every $x_i - m \\le 0$, so each term $e^{x_i - m}$ lies between 0 and 1, and one of them is exactly 1. So the sum lies between 1 and $n$, and its logarithm between 0 and $\\ln n$. In this form no exponential is above 1, so nothing can overflow. $\\operatorname{LSE}(1000, 1000, 998) = 1000 + \\ln(2 + e^{-2}) = 1000 + \\ln 2.13534 \\approx 1000.759$.",
    "(iv) Each addition returns the exact sum of its two inputs times a factor $1 + \\delta$ with $|\\delta| \\le u$. In the final result each $x_i$ stands multiplied by one such factor for every addition that it passed through. To first order a product of $r$ of them is $1 + \\theta$ with $|\\theta| \\le ru$. So the error is $\\sum_i x_i\\theta_i$, of size at most $ru\\sum_i|x_i|$, where $r$ is the most additions that any term passes through.",
    "One after another, $x_1$ passes through all $n - 1$ additions and the others through fewer. In pairs, each round halves the number of values, so every term passes through exactly $k$ additions. For $2^{20}$ positive terms $\\sum_i|x_i|$ is the sum itself, so the relative errors are at most about $2^{20} \\cdot 2^{-24} = \\frac{1}{16}$, and $20 \\cdot 2^{-24} \\approx 1.2 \\times 10^{-6}$.",
    "(v) Above $2^{24}$ the numbers of fp32 are 2 apart. $2^{24} + 1$ is a tie and goes to $2^{24}$, whose fraction is even. It happens again with the second 1, so the first machine gets $2^{24}$. The second adds $1 + 1 = 2$ exactly and gets $2^{24} + 2$, which is right.",
    "So rounded addition depends on the order. When gradients from several machines are added in the order in which they arrive, the last digits change from run to run, and training carries such differences on and makes them larger. Two runs agree bit for bit only if the order of every sum is fixed.",
    "Kahan keeps a total $s$ and a correction $c$, starting with $s = 2^{24}$, $c = 0$. For the first 1: $y = 1 - c = 1$, $t = s + y = 2^{24}$, $c = (t - s) - y = -1$. For the second: $y = 1 - (-1) = 2$, $t = 2^{24} + 2$, $c = 0$. The lost 1 was kept in $c$ and brought back, and the total is right.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) Error: aα − bβ, of size ≤ u|a| + u|b|. Over |a − b| that is the bound. It is large when a and b are nearly equal compared with their size: the good leading digits cancel and the rounding errors of a and b are left.",
        "(ii) (x − r)(x + r) = x² − r² = 1 with r = √(x² − 1), and x + r ≥ 1 > 0.",
        "x² = 10^16 > 2^53, where floats are 2 apart. 10^16 − 1 is half-way and goes to the even one, 10^16. So r = 10^8 and the left is 0. The right is 1/(2·10^8) = 5·10^−9, right to all digits. The left has none.",
        "(iii) Σe^{x_i} = e^m Σ e^{x_i − m}; take ln. Each term of the new sum is in (0, 1] and the largest is 1, so the sum is between 1 and n, and LSE between m and m + ln n. The exponents are ≤ 0, so no overflow. LSE = 1000 + ln(2 + e^−2) = 1000.759.",
        "(iv) fl(a + b) = (a + b)(1 + δ). A term is multiplied by one (1 + δ) for each addition it goes through, and a product of r of these is 1 + θ, |θ| ≤ ru to first order. In a row the first terms go through n − 1; in pairs every term goes through k = log₂ n. Summing |x_i||θ_i| gives both bounds.",
        "n = 2^20, u = 2^−24: relative 1/16 against 20·2^−24 ≈ 1.2·10^−6.",
        "(v) 2^24 + 1 is a tie and rounds to 2^24, twice, so 2^24. The other: 2^24 + 2, exact. Addition with rounding is not associative, so if machines' results are added in a different order the sum changes in its last digits, and a run is not repeated exactly unless the order is fixed.",
        "Kahan: s = 2^24, c = 0. y = 1, t = 2^24, c = (t − s) − y = −1. Then y = 1 + 1 = 2, t = 2^24 + 2, c = 0. Right.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the number of roundings a term meets only stated",
      answer: [
        "(i) The error of the difference is aα − bβ, of size at most u(|a| + |b|), so relative to |a − b| it is the bound. Large if a ≈ b.",
        "(ii) Multiply and divide by x + √(x² − 1): the numerator is x² − (x² − 1) = 1. In fp64 10^16 − 1 rounds to 10^16, so the left is 0 while the right is 5·10^−9, which is correct.",
        "(iii) Take e^m out of the sum. Every e^{x_i − m} ≤ 1 and one is 1, so 1 ≤ Σ ≤ n. No exponential exceeds 1. LSE = 1000 + ln(2.1353) = 1000.759.",
        "(iv) Errors build up with each addition: in a row there are n − 1 roundings and in pairs k levels, so the bounds are (n − 1)uΣ|x_i| and kuΣ|x_i|. For 2^20 terms: 0.06 and 0.0000012.",
        "(v) 2^24 and 2^24 + 2. The order matters, so parallel sums differ between runs unless the order is fixed.",
        "Kahan keeps what was lost: after the first 1 the correction is −1, so the next addend is 2 and the total 2^24 + 2.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the subtraction blamed",
      answer: [
        "(i) Subtracting two floats makes a rounding error of u, and for close numbers this error is larger.",
        "(ii) Both sides are equal by algebra, so fp64 gives the same for both, about 5·10^−9.",
        "(iii) LSE is about the maximum, so it is 1000.",
        "(iv) Each addition makes an error u, so the total is nu either way, and pairs only save time.",
        "(v) Both get 2^24 + 2, since addition is associative.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 1,
      failure: "unjustified-step",
    },
    {
      label: "addition taken to be free of the order",
      answer: [
        "(i) The error is aα − bβ, so at most u(|a| + |b|), and dividing by |a − b| gives the claim. It is large when a and b almost cancel.",
        "(ii) The product of the two is 1. In fp64 10^16 − 1 is a tie and rounds to 10^16, so the left is 0. The right is 5·10^−9, with all digits right.",
        "(iii) Factor e^m out, so LSE = m + ln Σ e^{x_i − m}. The sum is between 1 and n. The exponents are at most 0. The value is 1000.759.",
        "(iv) A term collects a factor 1 + δ for each addition it goes through: at most n − 1 in a row, exactly k in pairs. So the errors are at most (n − 1)uΣ|x_i| and kuΣ|x_i|, that is 1/16 and 1.2·10^−6 relative.",
        "(v) Both machines get 2^24 + 2, because the order of a sum makes no difference. So a run on several machines gives the same result each time, and Kahan's correction stays 0.",
      ].join("\n"),
      scores: { definitions: 1, justified: 1, strategy: 2, conclusion: 0 },
      failsAt: 5,
      failure: "unjustified-step",
    },
  ],
};

const SOLVING: WrittenPart = {
  id: "conditioning-solving",
  title: "Hard questions, bad methods, and three good ones",
  prompt:
    "$\\|A\\|$ is the largest factor by which $A$ stretches a vector, and $\\kappa(A) = \\|A\\|\\|A^{-1}\\|$. (i) Let $f$ be differentiable, with $x \\ne 0$ and $f(x) \\ne 0$. Show that a small relative error in $x$ is multiplied by about $\\left|\\frac{x f'(x)}{f(x)}\\right|$, and find this for $\\sqrt x$, and for $x - 1$ at $x = 1.001$. (ii) $A$ is invertible, $A\\mathbf x = \\mathbf b \\ne \\mathbf 0$ and $A(\\mathbf x + \\mathbf d) = \\mathbf b + \\mathbf e$. Prove that $\\frac{\\|\\mathbf d\\|}{\\|\\mathbf x\\|} \\le \\kappa(A)\\frac{\\|\\mathbf e\\|}{\\|\\mathbf b\\|}$. (iii) Say what it means for a method to be backward stable. Then solve $0.0001x + y = 2$, $x + y = 5$ by elimination, rounding every result to 3 significant digits, first in this order and then with the rows exchanged. The true answer is about (3, 2) and $\\kappa \\approx 2.6$. What is to blame for the bad result, and what does partial pivoting promise? (iv) Prove that if $A = LL^{\\mathsf T}$, with $L$ lower triangular and a positive diagonal, then $A$ is symmetric and positive definite, and no entry in row $i$ of $L$ is larger in size than $\\sqrt{a_{ii}}$. Find $L$ for $\\begin{pmatrix} 4 & 2 & 2 \\\\ 2 & 5 & 3 \\\\ 2 & 3 & 11 \\end{pmatrix}$. (v) $A = QR$ is tall, with orthonormal columns in $Q$ and $R$ invertible. Starting from the normal equations, show that the least-squares solution satisfies $R\\mathbf x = Q^{\\mathsf T}\\mathbf b$. Show that $\\kappa(A^{\\mathsf T}A) = \\kappa(A)^2$, where $\\kappa$ of a tall matrix is its largest singular value over its smallest. For $\\kappa(A) = 10^5$, how many digits can each way give in fp64, with 16, and in fp32, with 7?",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "The condition number as the factor from the relative error in to the relative error out, a property of the problem; a backward stable method as one whose answer is the exact answer to a problem with slightly changed data, a change of about u in relative size.",
        concepts: ["nm.condition-number", "nm.stability"],
      },
      {
        criterion: "justified",
        guide:
          "(i) f(x + h) − f(x) ≈ h f′(x), then relative; ½ and 1001. (ii) d = A⁻¹e and ‖b‖ ≤ ‖A‖‖x‖. (iii) (0, 2) and (3, 2). (iv) xᵀAx = ‖Lᵀx‖² > 0, as Lᵀ is invertible; the squares in row i add to a_ii; L has rows (2), (1, 2), (1, 1, 3). (v) QᵀQ = I, Rᵀ cancelled; the singular values of AᵀA are the squares. Score 1 for one step asserted without its reason or one slip in arithmetic.",
        concepts: ["nm.condition-number", "nm.matrix-condition", "nm.cholesky", "nm.qr-least-squares"],
      },
      {
        criterion: "strategy",
        guide:
          "Bounds the error of the answer from above and the size of the answer from below in (ii); separates the condition of the system from the stability of the method in (iii); and turns the quadratic form into a squared length in (iv).",
        concepts: ["nm.matrix-condition", "nm.stability", "nm.cholesky"],
      },
      {
        criterion: "conclusion",
        guide:
          "The method is to blame, as κ is small: the multiplier 10000 swamps the second equation. Pivoting keeps every multiplier at 1 or below in size. Digits: normal equations 6 and none, QR 11 and 2.",
        concepts: ["nm.pivoting", "nm.qr-least-squares"],
      },
    ],
  },
  solution: [
    "(i) If $x$ is changed by $h$, then $f$ changes by about $hf'(x)$. The relative error out is $\\left|\\frac{hf'(x)}{f(x)}\\right| = \\left|\\frac{xf'(x)}{f(x)}\\right| \\cdot \\left|\\frac hx\\right|$, so the factor is as claimed. For $\\sqrt x$ it is $\\frac{x}{2\\sqrt x \\cdot \\sqrt x} = \\frac12$. For $x - 1$ it is $\\frac{x}{x - 1} = \\frac{1.001}{0.001} = 1001$.",
    "(ii) Subtract the two systems: $A\\mathbf d = \\mathbf e$, so $\\mathbf d = A^{-1}\\mathbf e$ and $\\|\\mathbf d\\| \\le \\|A^{-1}\\|\\|\\mathbf e\\|$. Also $\\|\\mathbf b\\| = \\|A\\mathbf x\\| \\le \\|A\\|\\|\\mathbf x\\|$, so $\\frac{1}{\\|\\mathbf x\\|} \\le \\frac{\\|A\\|}{\\|\\mathbf b\\|}$. Here $\\mathbf x \\ne \\mathbf 0$, since $\\mathbf b \\ne \\mathbf 0$. Multiply the two.",
    "(iii) A method is backward stable if what it gives is the exact answer to a slightly changed problem, where the data are changed by about the size of one rounding, relatively. By (ii) its error is then about $\\kappa$ times that.",
    "In the order given the multiplier is 10000. The second row becomes $(1 - 10000)y = 5 - 20000$, stored as $-10000y = -20000$, so $y = 2$. The first row gives $x = (2 - 2)/0.0001 = 0$. With the rows exchanged the multiplier is 0.0001. The other row becomes $(1 - 0.0001)y = 2 - 0.0005$, stored as $1.00y = 2.00$, so $y = 2$ and $x = 5 - 2 = 3$.",
    "The condition number is 2.6, so the question is easy, and a stable method would lose hardly anything. Elimination without exchanges is to blame: the huge multiplier swamped the 1 and the 5 of the second equation, and they no longer count. Partial pivoting takes the largest entry of the column as the pivot, so every multiplier is at most 1 in size and nothing is swamped in this way.",
    "(iv) $(LL^{\\mathsf T})^{\\mathsf T} = LL^{\\mathsf T}$, so $A$ is symmetric. For $\\mathbf x \\ne \\mathbf 0$, $\\mathbf x^{\\mathsf T}LL^{\\mathsf T}\\mathbf x = \\|L^{\\mathsf T}\\mathbf x\\|^2$. $L^{\\mathsf T}$ is triangular with no 0 on its diagonal, so it is invertible, $L^{\\mathsf T}\\mathbf x \\ne \\mathbf 0$, and the value is positive.",
    "Entry $(i, i)$ of $LL^{\\mathsf T}$ is $\\sum_k \\ell_{ik}^2 = a_{ii}$. A sum of squares is at least each one of them, so $|\\ell_{ik}| \\le \\sqrt{a_{ii}}$.",
    "$\\ell_{11} = 2$, $\\ell_{21} = \\ell_{31} = \\frac22 = 1$, $\\ell_{22} = \\sqrt{5 - 1} = 2$, $\\ell_{32} = \\frac{3 - 1 \\cdot 1}{2} = 1$, $\\ell_{33} = \\sqrt{11 - 1 - 1} = 3$. So the rows of $L$ are $(2, 0, 0)$, $(1, 2, 0)$ and $(1, 1, 3)$.",
    "(v) The normal equations are $A^{\\mathsf T}A\\mathbf x = A^{\\mathsf T}\\mathbf b$. With $A = QR$ the left side is $R^{\\mathsf T}Q^{\\mathsf T}QR\\mathbf x = R^{\\mathsf T}R\\mathbf x$, since $Q^{\\mathsf T}Q = I$, and the right side is $R^{\\mathsf T}Q^{\\mathsf T}\\mathbf b$. $R^{\\mathsf T}$ is invertible, so $R\\mathbf x = Q^{\\mathsf T}\\mathbf b$.",
    "If $A$ has singular values $\\sigma_1 \\ge \\dots \\ge \\sigma_n > 0$, then $A^{\\mathsf T}A$ is symmetric with eigenvalues $\\sigma_i^2 > 0$, which are also its singular values. So $\\kappa(A^{\\mathsf T}A) = \\frac{\\sigma_1^2}{\\sigma_n^2} = \\kappa(A)^2$.",
    "With $\\kappa(A) = 10^5$ the normal equations lose about 10 digits and QR about 5. In fp64 that leaves 6 and 11. In fp32 the normal equations leave none, and QR about 2.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) f(x + h) − f(x) ≈ f′(x)h, so relative change out ≈ |f′(x)h/f(x)| = |x f′(x)/f(x)|·|h/x|. For √x: x·(1/(2√x))/√x = ½. For x − 1: x/(x − 1) = 1001 at 1.001.",
        "(ii) Ad = e, so ‖d‖ ≤ ‖A⁻¹‖‖e‖. ‖b‖ = ‖Ax‖ ≤ ‖A‖‖x‖, so 1/‖x‖ ≤ ‖A‖/‖b‖ (x ≠ 0 as b ≠ 0). Multiply.",
        "(iii) Backward stable: the computed answer solves exactly a problem whose data are off by only about a rounding error.",
        "As given: m = 10000, −10000y = −20000 after rounding, y = 2, x = (2 − 2)/0.0001 = 0. Exchanged: m = 0.0001, 1.00y = 2.00, y = 2, x = 5 − 2 = 3.",
        "κ is only 2.6, so the problem is not at fault. The method is: the large multiplier wipes out the second equation. With partial pivoting all multipliers are ≤ 1 in size.",
        "(iv) A = LLᵀ is symmetric. xᵀAx = (Lᵀx)ᵀ(Lᵀx) = ‖Lᵀx‖², which is 0 only if Lᵀx = 0, and Lᵀ is invertible (non-zero diagonal), so only for x = 0. a_ii = Σ_k l_ik² ≥ l_ik² gives |l_ik| ≤ √a_ii. L = [2 0 0; 1 2 0; 1 1 3].",
        "(v) RᵀQᵀQRx = RᵀQᵀb, QᵀQ = I and Rᵀ invertible, so Rx = Qᵀb. AᵀA has eigenvalues σᵢ², and for a positive definite matrix these are the singular values, so κ(AᵀA) = σ₁²/σₙ² = κ(A)².",
        "Normal equations: lose 10, so 6 digits in fp64 and none in fp32. QR: lose 5, so 11 and 2.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "positive definiteness without the reason it is never 0",
      answer: [
        "(i) df ≈ f′ dx, so df/f ≈ (x f′/f)(dx/x). ½ for the root, 1001 for x − 1.",
        "(ii) d = A⁻¹e gives ‖d‖ ≤ ‖A⁻¹‖‖e‖ and b = Ax gives ‖b‖ ≤ ‖A‖‖x‖. Together ‖d‖/‖x‖ ≤ ‖A‖‖A⁻¹‖‖e‖/‖b‖.",
        "(iii) Stable in the backward sense: right answer to nearly the right question. In order: y = 2, x = 0. Exchanged: y = 2, x = 3. The system has κ ≈ 2.6 and is easy, so elimination without exchanges is at fault. Pivoting keeps multipliers at most 1.",
        "(iv) xᵀLLᵀx = ‖Lᵀx‖² > 0. The diagonal gives a_ii = Σ l_ik², so |l_ik| ≤ √a_ii. L: 2; 1, 2; 1, 1, 3.",
        "(v) Put A = QR into AᵀAx = Aᵀb and cancel Rᵀ: Rx = Qᵀb. The singular values of AᵀA are σᵢ², so κ is squared. Digits left: normal equations 6 and 0, QR 11 and 2.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the matrix blamed",
      answer: [
        "(i) The derivative says how much f changes, so the factor is |f′(x)|: 1/(2√x) and 1.",
        "(ii) d = A⁻¹e, so ‖d‖ ≤ ‖A⁻¹‖‖e‖, and the relative error is at most κ times that of b.",
        "(iii) A method is backward stable if it gives the right answer. In the order given x = 0, y = 2. Exchanged x = 3, y = 2. The matrix has a tiny entry, so it is ill conditioned, and that is why the first answer is bad.",
        "(iv) A = LLᵀ is positive definite because its diagonal is positive. L = 2; 1, 2; 1, 1, 3.",
        "(v) Rx = Qᵀb since Q⁻¹ = Qᵀ. Both ways have the same condition number and give 11 digits.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 1,
      failure: "unjustified-step",
    },
    {
      label: "the blame right, the digits wrong",
      answer: [
        "(i) Relative change out over in is |x f′(x)/f(x)|, from f(x + h) ≈ f(x) + h f′(x). ½, and 1001.",
        "(ii) ‖d‖ ≤ ‖A⁻¹‖‖e‖ and ‖b‖ ≤ ‖A‖‖x‖ give the bound.",
        "(iii) Backward stable means that the answer is exact for slightly changed data. Without exchange x = 0, y = 2, with it x = 3, y = 2. Since κ is small, the method is at fault. Pivoting always makes a system well conditioned, so after it every digit is right.",
        "(iv) xᵀAx = ‖Lᵀx‖² > 0 for x ≠ 0, since Lᵀ is invertible. Σ l_ik² = a_ii bounds the entries. L has rows (2), (1, 2), (1, 1, 3).",
        "(v) RᵀRx = RᵀQᵀb, so Rx = Qᵀb. κ(AᵀA) = κ(A)². QR has κ(R) = 1, as Q is orthogonal, so it loses no digits at all: 16 in fp64 and 7 in fp32.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 1, conclusion: 0 },
      failsAt: 3,
      failure: "unjustified-step",
    },
  ],
};

const TRAINING: WrittenPart = {
  id: "low-precision-training",
  title: "Training in sixteen bits",
  prompt:
    "fp16 has 10 bits of fraction, numbers up to 65504, normal numbers down to $2^{-14}$ and subnormal ones down to $2^{-24}$. bf16 has 7 bits of fraction and the range of fp32, which has 23. All round to the nearest, with ties to even. (i) A weight of 1 receives 2000 updates of $+0.0003$. Prove that a weight kept in fp16 never changes, and that one kept in bf16 does not either. About where does one kept in fp32 end? (ii) Describe one training step in mixed precision: what is worked out in 16 bits, what is kept in 32, and where the change from one to the other comes. Why does it save time and memory although the weights are then stored twice? (iii) Three gradients of a network are $2 \\times 10^{-8}$, $5 \\times 10^{-6}$ and $3$. What does fp16 store for each? Show that multiplying the loss by $S$ multiplies every gradient by $S$, and find all powers of two $S$ for which all three are stored as normal numbers. Why take a power of two? (iv) A loss scaler starts at $S = 2^{16}$. When a gradient overflows it skips the step and halves $S$. With the gradients of (iii), how many steps are skipped before the first one that counts? Say what would happen to Adam if the step were taken all the same. (v) Why does training in bf16 usually need no loss scaling, and why does it still keep the weights in fp32? Compare the largest relative error of one rounding in the two formats.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "The gap above 1 is 2^(−f) and an update below half of it is lost; mixed precision as 16-bit forward and backward passes with a master copy of the weights in fp32; loss scaling as multiplying the loss by S and dividing the gradients by S again in fp32 before the update.",
        concepts: ["nm.formats", "nm.mixed-precision", "nm.loss-scaling"],
      },
      {
        criterion: "justified",
        guide:
          "(i) 0.0003 is below 2^(−11) ≈ 0.00049 and 2^(−8) ≈ 0.0039, and induction over the updates; about 1.6 in fp32. (iii) 0, about 5.0 × 10^(−6) as a subnormal with few bits, and 3; the chain rule; 2^12, 2^13 and 2^14 from S ≥ 3052 and S ≤ 21834. (iv) 2 steps, since 3 · 2^16 and 3 · 2^15 are above 65504. Score 1 for one step asserted without its reason or one slip in arithmetic.",
        concepts: ["nm.formats", "nm.mixed-precision", "nm.loss-scaling"],
      },
      {
        criterion: "strategy",
        guide:
          "Compares the update with half the gap at the weight in (i); and treats underflow and overflow as a lower and an upper limit on the one number S in (iii).",
        concepts: ["nm.mixed-precision", "nm.loss-scaling"],
      },
      {
        criterion: "conclusion",
        guide:
          "The arithmetic and the activations are in 16 bits, and they are most of the time and memory. Infinity or NaN would enter Adam's running averages and stay there. bf16 has the exponent range of fp32, so small gradients do not underflow, but its precision is lower, 2^(−8) against 2^(−11), so small updates would be lost.",
        concepts: ["nm.mixed-precision", "nm.loss-scaling", "nm.formats"],
      },
    ],
  },
  solution: [
    "(i) In fp16 the next number above 1 is $1 + 2^{-10}$. The update 0.0003 is less than half of that gap, $2^{-11} \\approx 0.00049$, so $1 + 0.0003$ is nearer to 1 than to the next number and is stored as 1. Each update therefore starts from 1 and ends at 1, and by induction the weight is 1 after all 2000. In bf16 the gap is $2^{-7}$ and half of it $2^{-8} \\approx 0.0039$, larger still, so the same holds.",
    "In fp32 the gap above 1 is $2^{-23} \\approx 10^{-7}$, far below the update, so the updates add up to about $2000 \\times 0.0003 = 0.6$ and the weight ends near 1.6.",
    "(ii) The master weights are kept in fp32. At each step they are rounded to 16 bits, and the forward and backward passes use these, so activations and gradients are in 16 bits. The gradients are then changed to fp32, and the optimiser updates the master weights in fp32. A few sensitive operations, such as long sums and softmax, are done in fp32 too.",
    "Nearly all the time goes into the matrix products and nearly all the memory of training into the activations, and both are in 16 bits. A second copy of the weights is small beside that.",
    "(iii) $2 \\times 10^{-8}$ is below $2^{-25} \\approx 3 \\times 10^{-8}$, half the smallest number, so it is stored as 0. $5 \\times 10^{-6}$ is below $2^{-14} \\approx 6.1 \\times 10^{-5}$, so it is subnormal: it is stored as $84 \\cdot 2^{-24} \\approx 5.007 \\times 10^{-6}$, with only 7 bits. And 3 is stored exactly.",
    "$S$ is a constant, so $\\frac{\\partial (SL)}{\\partial w} = S\\frac{\\partial L}{\\partial w}$ for every weight $w$. In the backward pass each gradient on the way is a sum of products with one factor from the layer above, so all of them carry the factor $S$ from the start.",
    "The smallest needs $2 \\times 10^{-8}S \\ge 2^{-14}$, that is $S \\ge 3052$. The largest needs $3S \\le 65504$, that is $S \\le 21834$. The powers of two between are $2^{12} = 4096$, $2^{13}$ and $2^{14} = 16384$. The middle gradient is then normal too. Multiplying or dividing by a power of two only changes the exponent, so the scaling itself makes no rounding error.",
    "(iv) $3 \\cdot 2^{16}$ and $3 \\cdot 2^{15} = 98304$ are above 65504 and overflow. $3 \\cdot 2^{14} = 49152$ does not. So two steps are skipped, and the third one counts.",
    "If the step were taken, infinity would go into Adam's running averages of the gradient and of its square. Infinity over the root of infinity is NaN, so the weight becomes NaN. The averages keep a share of their old value for ever, so they stay infinite or NaN, and every later step is ruined, even with good gradients.",
    "(v) bf16 has as many bits of exponent as fp32, so it holds sizes down to about $10^{-38}$, and small gradients do not underflow. It pays with precision. One rounding is off by up to $2^{-8} \\approx 0.4$ per cent in bf16 and $2^{-11} \\approx 0.05$ per cent in fp16. By (i) small updates to a weight kept in bf16 would be lost, even more than in fp16. So the master weights stay in fp32.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) fp16: the next number after 1 is 1 + 2^−10, half the gap is 2^−11 = 0.00049 > 0.0003, so 1.0003 rounds to 1. The weight is 1 before and after each update, so by induction always. bf16: half the gap is 2^−8 = 0.0039, the same argument. fp32: the gap is 1.2·10^−7, so it ends near 1 + 2000·0.0003 = 1.6.",
        "(ii) Keep master weights in fp32. Cast them to 16 bits, run forward and backward in 16 bits, turn the gradients into fp32, unscale, and update the master copy. Matrix products take most of the time and activations most of the memory, and both are halved or better, so the second copy of the weights does not matter much.",
        "(iii) 2·10^−8 < 2^−25, so 0. 5·10^−6 < 2^−14, so it is subnormal and kept to about 7 bits, 5.007·10^−6. 3 is exact.",
        "d(SL)/dw = S dL/dw since S is constant, and the chain rule passes the factor through every layer. Need 2·10^−8 S ≥ 2^−14, so S ≥ 3052, and 3S ≤ 65504, so S ≤ 21834: S = 4096, 8192, 16384. A power of two only changes the exponent, so no digits are lost.",
        "(iv) 3·65536 and 3·32768 overflow, 3·16384 = 49152 fits. Two steps are skipped. If one were taken, Adam's m and v would become infinite, m/√v = NaN, the weight NaN, and since m and v are running averages they never recover.",
        "(v) bf16 has fp32's exponent, so gradients of 10^−8 are ordinary numbers. Its rounding error is up to 2^−8, eight times fp16's 2^−11, so updates to weights in bf16 would vanish as in (i), and an fp32 copy is needed.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the chain rule and the subnormal passed over",
      answer: [
        "(i) Half the gap above 1 is 2^−11 ≈ 0.0005 in fp16 and 2^−8 ≈ 0.004 in bf16. 0.0003 is less than both, so every update rounds back to 1. In fp32 the weight ends at about 1.6.",
        "(ii) Forward and backward in 16 bits, weights and the optimiser in fp32, gradients cast to fp32 before the update. The activations and the products dominate, so it still saves.",
        "(iii) fp16 stores 0, about 5·10^−6 and 3. Scaling the loss scales the gradients. We need S ≥ 6.1·10^−5/2·10^−8 = 3050 and S ≤ 65504/3 = 21835, so 2^12, 2^13, 2^14. Powers of two are exact.",
        "(iv) 2^16 and 2^15 overflow for the gradient 3, so 2 steps are skipped. With an infinite gradient Adam's averages would be infinite or NaN from then on.",
        "(v) bf16 has the range of fp32, so nothing underflows. But its precision is 2^−8 against 2^−11, so small updates are lost unless the weights are in fp32.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "range and precision mixed up",
      answer: [
        "(i) 0.0003 is larger than the smallest number of fp16, 2^−24, so it is added correctly and the weight ends at 1.6 in every format.",
        "(ii) Mixed precision keeps half of the layers in fp16 and the other half in fp32, which saves a quarter of the memory.",
        "(iii) All three are within the range, so they are stored exactly. S should be as large as possible.",
        "(iv) No step is skipped, because 3 is far below 65504.",
        "(v) bf16 is more precise than fp16, so it needs no scaling.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 1,
      failure: "equivocation",
    },
    {
      label: "bf16 taken to be more precise",
      answer: [
        "(i) In fp16 half the gap at 1 is 2^−11 ≈ 0.00049 > 0.0003, so 1.0003 is stored as 1, and by induction the weight stays 1. In bf16 half the gap is 2^−8, so the same. In fp32 it ends near 1.6.",
        "(ii) Cast the fp32 weights to 16 bits, run both passes there, cast the gradients to fp32 and update the fp32 weights. The passes are where the time and the memory go.",
        "(iii) 0, 5.007·10^−6 as a subnormal, and 3. d(SL)/dw = S·dL/dw. S from 3052 to 21834, so 4096, 8192 and 16384. A power of two only moves the exponent.",
        "(iv) Two steps are skipped, at 2^16 and 2^15. Taking them would do little harm, since Adam divides by the size of the gradient.",
        "(v) bf16 needs no scaling because it is more precise than fp16, and it keeps weights in fp32 out of habit.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 0 },
      failsAt: 4,
      failure: "unjustified-step",
    },
  ],
};

const ITERATING: WrittenPart = {
  id: "iterative-solving",
  title: "Solving by getting closer",
  prompt:
    "(i) Let $\\mathbf x^* = G\\mathbf x^* + \\mathbf c$ and $\\mathbf x_{k+1} = G\\mathbf x_k + \\mathbf c$. Show that $\\mathbf x_k - \\mathbf x^* = G^k(\\mathbf x_0 - \\mathbf x^*)$. Write down Jacobi's step for $A\\mathbf x = \\mathbf b$, one unknown at a time, and give the entries of its $G$. (ii) Suppose that in each row of $A$ the diagonal entry is larger in size than all the others together. Prove that Jacobi converges from every start. (iii) Show that Jacobi does not converge from every start for $\\begin{pmatrix} 1 & 2 \\\\ 3 & 1 \\end{pmatrix}$, though the matrix is invertible, and that it does once the rows are exchanged. How does Gauss–Seidel differ from Jacobi? (iv) From here $A$ is symmetric and positive definite, and $q(\\mathbf x) = \\frac12\\mathbf x^{\\mathsf T}A\\mathbf x - \\mathbf b^{\\mathsf T}\\mathbf x$. Prove that the solution of $A\\mathbf x = \\mathbf b$ is the only point where $q$ is smallest. Show that along a direction $\\mathbf p \\ne \\mathbf 0$ from $\\mathbf x$ the best step is $\\alpha = \\frac{\\mathbf p^{\\mathsf T}\\mathbf r}{\\mathbf p^{\\mathsf T}A\\mathbf p}$ with $\\mathbf r = \\mathbf b - A\\mathbf x$. Then carry out conjugate gradients from $\\mathbf 0$ on $\\begin{pmatrix} 3 & 1 \\\\ 1 & 3 \\end{pmatrix}\\mathbf x = \\begin{pmatrix} 4 \\\\ 0 \\end{pmatrix}$, and check that its two directions are conjugate. (v) Precondition $\\begin{pmatrix} 1 & 8 \\\\ 8 & 100 \\end{pmatrix}$, whose condition number is about 281, by its diagonal. Find the new condition number. If the condition number of a large system falls in the same way, about how many times fewer steps does conjugate gradients take? Say what makes a good preconditioner $M$, and why $M = A$ is not one.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Jacobi's step from the old values, with G having −a_ij / a_ii off the diagonal and 0 on it; Gauss–Seidel using each new value at once; conjugate as pᵀAs = 0; and a preconditioner as an M close to A with systems that are easy to solve.",
        concepts: ["nm.jacobi-gauss-seidel", "nm.conjugate-gradient", "nm.preconditioning"],
      },
      {
        criterion: "justified",
        guide:
          "(i) Subtract, and induction. (ii) The largest error is multiplied by at most c = max Σ|a_ij|/|a_ii| < 1. (iii) Eigenvalues ±√6, and c = ½ after the exchange. (iv) q(x* + d) − q(x*) = ½dᵀAd > 0; q along p is a parabola in α; the steps (4/3, 0) and (3/2, −1/2) with α = 1/3, β = 1/9, α = 3/8. (v) 0.8 off the diagonal and 9. Score 1 for one step asserted without its reason or one slip in arithmetic.",
        concepts: ["nm.jacobi-gauss-seidel", "nm.conjugate-gradient", "nm.preconditioning"],
      },
      {
        criterion: "strategy",
        guide:
          "Follows the error rather than the iterates in (i) to (iii); completes the square, or uses the gradient and convexity, in (iv); and scales both rows and columns by the root of the diagonal in (v).",
        concepts: ["nm.jacobi-gauss-seidel", "nm.conjugate-gradient"],
      },
      {
        criterion: "conclusion",
        guide:
          "Whether Jacobi converges depends on the order of the equations. Conjugate gradients ends at the exact answer after two steps. The steps go with √κ, so there are about 5.6 times fewer. With M = A one step would do, but that step is the original problem.",
        concepts: ["nm.jacobi-gauss-seidel", "nm.conjugate-gradient", "nm.preconditioning"],
      },
    ],
  },
  solution: [
    "(i) Subtract: $\\mathbf x_{k+1} - \\mathbf x^* = G(\\mathbf x_k - \\mathbf x^*)$. For $k = 0$ the claim is plain, and each step puts one more $G$ in front, so it holds for every $k$ by induction.",
    "Jacobi solves equation $i$ for $x_i$ with the old values elsewhere: $x_i^{\\text{new}} = \\frac{1}{a_{ii}}\\left(b_i - \\sum_{j \\ne i}a_{ij}x_j\\right)$. So $G$ has 0 on its diagonal and $-\\frac{a_{ij}}{a_{ii}}$ elsewhere.",
    "(ii) Let $c = \\max_i\\sum_{j \\ne i}\\frac{|a_{ij}|}{|a_{ii}|}$. By the assumption each of these finitely many sums is below 1, so $c < 1$. Let $E$ be the size of the largest entry of the error $\\mathbf e$. By (i) entry $i$ of the new error is $-\\sum_{j \\ne i}\\frac{a_{ij}}{a_{ii}}e_j$, of size at most $\\sum_{j \\ne i}\\frac{|a_{ij}|}{|a_{ii}|}E \\le cE$. After $k$ steps no entry is larger than $c^kE$, which goes to 0, whatever the start was.",
    "(iii) Here $G = \\begin{pmatrix} 0 & -2 \\\\ -3 & 0 \\end{pmatrix}$, with $\\lambda^2 = 6$ and eigenvalues $\\pm\\sqrt6$. If the first error is an eigenvector, each step multiplies it by a number of size $\\sqrt6 > 1$, and it grows without limit. The determinant is $1 - 6 = -5$, so the matrix is invertible. With the rows exchanged it is $\\begin{pmatrix} 3 & 1 \\\\ 1 & 2 \\end{pmatrix}$, where $3 > 1$ and $2 > 1$, so by (ii) Jacobi converges, with $c = \\frac12$. The equations are the same. Only their order has changed.",
    "Gauss–Seidel uses each new value as soon as it has it, for the unknowns that follow in the same sweep. Jacobi uses only old values until the sweep is over.",
    "(iv) Let $A\\mathbf x^* = \\mathbf b$. Then $q(\\mathbf x^* + \\mathbf d) - q(\\mathbf x^*) = \\frac12\\mathbf d^{\\mathsf T}A\\mathbf d + \\mathbf d^{\\mathsf T}(A\\mathbf x^* - \\mathbf b) = \\frac12\\mathbf d^{\\mathsf T}A\\mathbf d$, where we used that $A$ is symmetric. This is above 0 for every $\\mathbf d \\ne \\mathbf 0$, since $A$ is positive definite. So $\\mathbf x^*$ is the only minimum.",
    "Along $\\mathbf p$, $q(\\mathbf x + \\alpha\\mathbf p) = q(\\mathbf x) - \\alpha\\,\\mathbf p^{\\mathsf T}\\mathbf r + \\frac12\\alpha^2\\,\\mathbf p^{\\mathsf T}A\\mathbf p$. As $\\mathbf p^{\\mathsf T}A\\mathbf p > 0$ this is a parabola that opens upwards, and it is lowest where its derivative $-\\mathbf p^{\\mathsf T}\\mathbf r + \\alpha\\,\\mathbf p^{\\mathsf T}A\\mathbf p$ is 0.",
    "Start: $\\mathbf r = \\mathbf p = (4, 0)$, $A\\mathbf p = (12, 4)$, $\\alpha = \\frac{16}{48} = \\frac13$. So $\\mathbf x = \\left(\\frac43, 0\\right)$ and $\\mathbf r' = \\left(0, -\\frac43\\right)$. Then $\\beta = \\frac{16/9}{16} = \\frac19$ and $\\mathbf p' = \\mathbf r' + \\frac19\\mathbf p = \\left(\\frac49, -\\frac43\\right)$. Next $A\\mathbf p' = \\left(0, -\\frac{32}{9}\\right)$ and $\\alpha = \\frac{16/9}{128/27} = \\frac38$, so $\\mathbf x = \\left(\\frac43 + \\frac16, -\\frac12\\right) = \\left(\\frac32, -\\frac12\\right)$. This solves the system: $\\frac92 - \\frac12 = 4$ and $\\frac32 - \\frac32 = 0$. And $\\mathbf p^{\\mathsf T}A\\mathbf p' = 4 \\cdot 0 + 0 \\cdot \\left(-\\frac{32}{9}\\right) = 0$, so the directions are conjugate.",
    "(v) With $M = \\operatorname{diag}(1, 100)$, dividing rows and columns by the roots 1 and 10 gives $\\begin{pmatrix} 1 & 0.8 \\\\ 0.8 & 1 \\end{pmatrix}$, with eigenvalues 1.8 and 0.2. The condition number is 9.",
    "The number of steps goes with $\\sqrt\\kappa$, so it falls by a factor of about $\\sqrt{281/9} \\approx 5.6$.",
    "A good $M$ is symmetric and positive definite, close to $A$, so that $M^{-1}A$ has its eigenvalues close together, and $M\\mathbf z = \\mathbf r$ is cheap to solve, since that is done at every step. With $M = A$ the first step gives the answer, but to take it you must solve a system with $A$, which is the problem you started with.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) x_{k+1} − x* = Gx_k + c − (Gx* + c) = G(x_k − x*), so by induction it is G^k(x₀ − x*). Jacobi: x_i ← (b_i − Σ_{j≠i} a_ij x_j)/a_ii, all from old values. G has zeros on the diagonal and −a_ij/a_ii off it.",
        "(ii) c = max_i Σ_{j≠i}|a_ij|/|a_ii| < 1. If all entries of e are ≤ E in size, entry i of Ge is ≤ Σ|a_ij|/|a_ii|·E ≤ cE. So after k steps ≤ c^k E → 0 from any start.",
        "(iii) G = [0 −2; −3 0], eigenvalues ±√6, size > 1. Start with an error along an eigenvector and it grows by √6 each step. det = −5 ≠ 0. Exchanged: [3 1; 1 2] is strictly dominant with c = ½, so it converges by (ii). Gauss–Seidel puts each new value to use at once within the sweep.",
        "(iv) q(x* + d) = q(x*) + dᵀ(Ax* − b) + ½dᵀAd = q(x*) + ½dᵀAd > q(x*) for d ≠ 0. Along p: q(x + αp) = q(x) − αpᵀr + ½α²pᵀAp, a parabola with pᵀAp > 0, lowest at α = pᵀr/pᵀAp.",
        "CG: p = r = (4, 0), Ap = (12, 4), α = 16/48 = 1/3, x = (4/3, 0), r = (0, −4/3), β = (16/9)/16 = 1/9, p = (4/9, −4/3), Ap = (0, −32/9), α = (16/9)/(128/27) = 3/8, x = (3/2, −1/2), which is exact. First p times A times second p: (4, 0)·(0, −32/9) = 0, conjugate.",
        "(v) Scaling by 1 and 1/10 on both sides gives [1 0.8; 0.8 1], eigenvalues 1.8 and 0.2, κ = 9. Steps go like √κ: √(281/9) ≈ 5.6 times fewer.",
        "M should be near A, so the eigenvalues of M⁻¹A bunch together, and Mz = r must be easy. M = A gives one step, but that step is solving with A, which is the whole problem.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the only minimum asserted from the gradient",
      answer: [
        "(i) Subtracting the two equations gives e_{k+1} = Ge_k, so e_k = G^k e₀. Jacobi: x_i = (b_i − Σ_{j≠i} a_ij x_j)/a_ii with old x. G_ij = −a_ij/a_ii, G_ii = 0.",
        "(ii) The largest error shrinks by at least c = max Σ_{j≠i}|a_ij|/|a_ii| < 1 each step, by the triangle inequality, so c^k E → 0.",
        "(iii) G = [0 −2; −3 0] has eigenvalues ±√6, so errors along an eigenvector grow. After the exchange 3 > 1 and 2 > 1, so (ii) applies. Gauss–Seidel uses new values at once.",
        "(iv) ∇q = Ax − b is 0 only at the solution, so the minimum is there. d/dα q(x + αp) = −pᵀr + αpᵀAp = 0 gives α.",
        "CG: x₁ = (4/3, 0), r₁ = (0, −4/3), β = 1/9, p₁ = (4/9, −4/3), α = 3/8, x₂ = (3/2, −1/2). p₀ᵀAp₁ = 0.",
        "(v) Scaled matrix [1 0.8; 0.8 1], κ = 1.8/0.2 = 9, so about √(281/9) = 5.6 times fewer steps. M should be like A but easy to solve with. M = A is as hard as the problem.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "convergence assumed",
      answer: [
        "(i) Jacobi gets closer at each step, so the error is multiplied by G, which is A with its diagonal removed.",
        "(ii) Since the diagonal is large, the method converges to the solution, and so the error goes to 0.",
        "(iii) The matrix is invertible, so Jacobi converges for it too. Exchanging rows changes the solution.",
        "(iv) q is smallest where Ax = b because that is the solution. CG gives (1.5, −0.5).",
        "(v) The diagonal is 1 and 100, so κ is now 100. M = A is the best preconditioner, since one step is enough.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 1,
      failure: "circular-step",
    },
    {
      label: "M = A praised, and the steps counted by the condition number",
      answer: [
        "(i) e_{k+1} = Ge_k by subtracting, so e_k = G^k e₀. G has −a_ij/a_ii off the diagonal, 0 on it, from x_i ← (b_i − Σ a_ij x_j)/a_ii.",
        "(ii) With c = max Σ_{j≠i}|a_ij|/|a_ii| < 1, each entry of the new error is ≤ cE, so the errors go to 0 like c^k.",
        "(iii) G = [0 −2; −3 0] has eigenvalues ±√6 of size above 1, so it fails from an eigenvector. After the exchange the matrix is strictly dominant. Gauss–Seidel uses new values at once.",
        "(iv) q(x* + d) − q(x*) = ½dᵀAd > 0. Minimising the parabola in α gives the formula. The steps are x = (4/3, 0), then (3/2, −1/2), with β = 1/9 and α = 3/8, and p₀ᵀAp₁ = 0.",
        "(v) After scaling κ = 9, so there are 281/9 ≈ 31 times fewer steps. The best M is A itself: it needs a single step, so it is what one should use whenever possible.",
      ].join("\n"),
      scores: { definitions: 1, justified: 2, strategy: 2, conclusion: 0 },
      failsAt: 5,
      failure: "non-sequitur",
    },
  ],
};

const STEPPING: WrittenPart = {
  id: "stepping-time",
  title: "Following a slope, step by step",
  prompt:
    "(i) Write down Euler's method for $y' = f(t, y)$. Suppose $|f(t, y) - f(t, z)| \\le L|y - z|$ with $L > 0$, and $|y''| \\le M$ up to the time $T$. Prove that at every step up to $T$ the error is at most $\\frac{hM}{2L}\\left(e^{LT} - 1\\right)$. You may use $1 + s \\le e^s$. What order does that give? (ii) For $y' = \\lambda y$ let $z = h\\lambda$. Show that one step of the midpoint method multiplies $y$ by $1 + z + \\frac{z^2}{2}$, and one of the classical Runge–Kutta method by $1 + z + \\frac{z^2}{2} + \\frac{z^3}{6} + \\frac{z^4}{24}$. Compare with the exact factor, and say what this suggests about the orders. Find both, and Euler's, for $z = -1$. (iii) An adaptive solver takes each step with Euler and with Heun. Say how it estimates the error of the step, what it does when the estimate is above the tolerance, and derive its rule for the next step from the order of Euler's method. It has tried $h = 0.1$, with an estimate of 0.0025 and a tolerance of 0.0001. How long is the next try, with the usual margin of 0.9? (iv) Gradient descent runs on a quadratic loss with curvatures 1 and 100. Show that it is Euler's method on a differential equation, and find the learning rates for which both directions go to 0. With a rate of 0.01, how many steps does the slow direction need to come down to 1 per cent? (v) Show that implicit Euler with $h = 1$ needs 7 steps for the same. Say what each of its steps costs, and why this equation is called stiff although its solutions are smooth and errors in the start die out.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Euler's step y + h f(t, y); order p as an error of size h^p at a fixed time, from local errors of size h^(p+1); implicit Euler with the slope at the end of the step; stiff as a step limited by stability and not by accuracy.",
        concepts: ["nm.euler-method", "nm.runge-kutta", "nm.stiffness"],
      },
      {
        criterion: "justified",
        guide:
          "(i) e_(k+1) ≤ (1 + hL)e_k + Mh²/2 from Taylor's theorem, the geometric sum, and (1 + hL)^k ≤ e^(LT). (ii) The slopes worked out one by one; 0, 0.5 and 0.375 against 0.368. (iii) The error of a step goes with h², so the factor is the root of tol/err; 0.018. (iv) |1 − h| < 1 and |1 − 100h| < 1 give h < 0.02; 459 steps. (v) (1/2)^7 < 0.01 < (1/2)^6. Score 1 for one step asserted without its reason or one slip in arithmetic.",
        concepts: ["nm.euler-method", "nm.runge-kutta", "nm.adaptive-steps", "nm.stiffness"],
      },
      {
        criterion: "strategy",
        guide:
          "Separates the new error of a step from the old error carried on in (i); compares the factors with the Taylor series of e^z in (ii); and looks at each direction on its own in (iv) and (v).",
        concepts: ["nm.euler-method", "nm.runge-kutta", "nm.stiffness"],
      },
      {
        criterion: "conclusion",
        guide:
          "Order 1 for Euler, and orders 2 and 4 suggested by the terms that agree with e^z. The step above tolerance is thrown away and tried again. The steep direction, though it dies at once, holds the step below 0.02 while the slow one needs hundreds of steps. Each implicit step solves a linear system.",
        concepts: ["nm.runge-kutta", "nm.adaptive-steps", "nm.stiffness"],
      },
    ],
  },
  solution: [
    "(i) $y_{k+1} = y_k + hf(t_k, y_k)$ with $t_{k+1} = t_k + h$. Let $e_k = |y(t_k) - y_k|$, so $e_0 = 0$. By Taylor's theorem $y(t_{k+1}) = y(t_k) + hf(t_k, y(t_k)) + R$ with $|R| \\le \\frac12Mh^2$. Subtract the step: $e_{k+1} \\le e_k + h|f(t_k, y(t_k)) - f(t_k, y_k)| + \\frac12Mh^2 \\le (1 + hL)e_k + \\frac12Mh^2$.",
    "Use this $k$ times: $e_k \\le \\frac12Mh^2\\left(1 + (1 + hL) + \\dots + (1 + hL)^{k-1}\\right) = \\frac12Mh^2\\frac{(1 + hL)^k - 1}{hL} = \\frac{hM}{2L}\\left((1 + hL)^k - 1\\right)$. Since $1 + hL \\le e^{hL}$ and $kh \\le T$, the power is at most $e^{LT}$. At a fixed time the error is at most a constant times $h$: order 1.",
    "(ii) Midpoint: $k_1 = \\lambda y$, then $k_2 = \\lambda\\left(y + \\frac h2\\lambda y\\right) = \\lambda y\\left(1 + \\frac z2\\right)$, and $y + hk_2 = y\\left(1 + z + \\frac{z^2}{2}\\right)$.",
    "Runge–Kutta: $k_1 = \\lambda y$, $k_2 = \\lambda y\\left(1 + \\frac z2\\right)$, $k_3 = \\lambda y\\left(1 + \\frac z2 + \\frac{z^2}{4}\\right)$, $k_4 = \\lambda y\\left(1 + z + \\frac{z^2}{2} + \\frac{z^3}{4}\\right)$. Now $k_1 + 2k_2 + 2k_3 + k_4 = \\lambda y\\left(6 + 3z + z^2 + \\frac{z^3}{4}\\right)$, and multiplying by $\\frac h6$ and adding $y$ gives $y\\left(1 + z + \\frac{z^2}{2} + \\frac{z^3}{6} + \\frac{z^4}{24}\\right)$.",
    "The exact factor over one step is $e^z = 1 + z + \\frac{z^2}{2} + \\frac{z^3}{6} + \\dots$. The midpoint method agrees up to $z^2$, so one step is out by about $z^3$, which suggests order 2. Runge–Kutta agrees up to $z^4$ and is out by about $z^5$: order 4. For $z = -1$ Euler gives 0, the midpoint method 0.5 and Runge–Kutta 0.375, against $e^{-1} \\approx 0.368$.",
    "(iii) Heun's answer is of order 2 and much better than Euler's, so the size of the difference of the two estimates the error of Euler's step. If it is above the tolerance, the step is thrown away and tried again from the same point with a shorter $h$. Euler has order 1, so the error of one step is about $Ch^2$. From $\\text{err} = Ch^2$ and $\\text{tol} = Ch_{\\text{new}}^2$ we get $h_{\\text{new}} = h\\sqrt{\\text{tol}/\\text{err}}$, and the margin of 0.9 makes it likely that the next try is accepted. Here $0.9 \\times 0.1 \\times \\sqrt{0.0001/0.0025} = 0.09 \\times \\frac15 = 0.018$.",
    "(iv) Gradient descent sets $\\mathbf x \\leftarrow \\mathbf x - h\\nabla L(\\mathbf x)$, which is Euler's step for $\\mathbf x' = -\\nabla L(\\mathbf x)$. For a quadratic loss each direction with curvature $\\mu$ follows $x' = -\\mu x$, and a step multiplies it by $1 - h\\mu$. It goes to 0 exactly when $|1 - h\\mu| < 1$, that is $0 < h < \\frac2\\mu$. For the curvature 100 that is $h < 0.02$, and then the other goes to 0 as well.",
    "With $h = 0.01$ the slow direction is multiplied by 0.99 at each step. $0.99^k \\le 0.01$ needs $k \\ge \\frac{\\ln 0.01}{\\ln 0.99} \\approx 458.2$, so 459 steps.",
    "(v) Implicit Euler solves $x_{\\text{new}} = x - h\\mu x_{\\text{new}}$, so it multiplies by $\\frac{1}{1 + h\\mu}$. For $h = 1$ that is $\\frac12$ in the slow direction and $\\frac{1}{101}$ in the steep one. $\\left(\\frac12\\right)^6 \\approx 0.016$ and $\\left(\\frac12\\right)^7 \\approx 0.0078$, so 7 steps. Each step has to solve the linear system $(I + hH)\\mathbf x_{\\text{new}} = \\mathbf x$, where $H$ is the Hessian, which costs far more than one gradient.",
    "The part along the steep direction dies out within a moment, and what is left is smooth and slow. Accuracy would allow long steps. But Euler's method blows up in the steep direction as soon as $h$ passes 0.02, even when hardly anything is left there. So stability sets the step, and that is what stiff means. The problem itself is well conditioned, as neighbouring solutions run together. The explicit method is what is unstable.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) y_{k+1} = y_k + h f(t_k, y_k). Taylor: y(t_{k+1}) = y(t_k) + h f(t_k, y(t_k)) + R, |R| ≤ Mh²/2. Subtracting, e_{k+1} ≤ e_k + hL e_k + Mh²/2 = (1 + hL)e_k + Mh²/2, with e₀ = 0.",
        "So e_k ≤ (Mh²/2)·((1 + hL)^k − 1)/(hL) by the geometric sum, and (1 + hL)^k ≤ e^{khL} ≤ e^{LT}. That is hM/(2L)·(e^{LT} − 1). It goes with h, so order 1.",
        "(ii) Midpoint: k₁ = λy, k₂ = λ(1 + z/2)y, y + hk₂ = (1 + z + z²/2)y. RK4: k₃ = λ(1 + z/2 + z²/4)y, k₄ = λ(1 + z + z²/2 + z³/4)y, and y + h/6(k₁ + 2k₂ + 2k₃ + k₄) = (1 + z + z²/2 + z³/6 + z⁴/24)y.",
        "The exact factor is e^z. They agree with its series up to z² and z⁴, so one step is off by z³ and z⁵, which points to orders 2 and 4. At z = −1: Euler 0, midpoint 0.5, RK4 0.375, exact 0.368.",
        "(iii) Estimate: |Heun − Euler|, as Heun is far closer to the truth. If it is above the tolerance: reject and repeat from the same point with a shorter step. A step's error is about Ch², so tol/err = (h_new/h)², h_new = 0.9 h √(tol/err) = 0.9·0.1·0.2 = 0.018.",
        "(iv) x − h∇L(x) is the Euler step for x′ = −∇L(x). Along curvature μ the factor is 1 − hμ, below 1 in size iff h < 2/μ. So h < 0.02 for both. With 0.01 the slow factor is 0.99, and 0.99^k ≤ 0.01 first at k = 459.",
        "(v) Implicit: x_new = x − hμx_new, factor 1/(1 + hμ) = 1/2 for μ = 1, h = 1. 2^−6 = 0.0156, 2^−7 = 0.0078, so 7. The steep one gets 1/101. Each step costs a linear solve with I + hH.",
        "Stiff: the steep part is gone almost at once, but Euler still has to keep h < 0.02 or it explodes there, though accuracy would allow much longer steps. Nearby solutions come together, so the problem is well conditioned, and only the explicit method is unstable.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the geometric sum and the rule for the step only stated",
      answer: [
        "(i) y ← y + hf(t, y). By Taylor each step adds at most Mh²/2 and multiplies the old error by at most 1 + hL. Adding up gives hM/(2L)(e^{LT} − 1), so order 1.",
        "(ii) Midpoint: k₂ = λ(y + hλy/2), so the factor is 1 + z + z²/2. RK4 in the same way gives the series up to z⁴/24. The exact factor is e^z, so they match to orders 2 and 4. For z = −1: 0, 0.5, 0.375 against 0.368.",
        "(iii) The difference between Heun and Euler is the estimate. Above the tolerance the step is rejected and repeated with a shorter one, h_new = 0.9 h √(tol/err) = 0.018, as the error of a step goes with h².",
        "(iv) It is Euler on x′ = −∇L. The factors are 1 − h and 1 − 100h, so we need h < 0.02. 0.99^459 < 0.01, so 459 steps.",
        "(v) The factor of implicit Euler is 1/(1 + h) = ½, and ½⁷ < 0.01 < ½⁶, so 7 steps, each with a linear system to solve. It is stiff because the direction with curvature 100 limits the step long after it has died out. The solutions run together, so the problem is fine and the method is not.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the local error taken for the whole",
      answer: [
        "(i) One step leaves out Mh²/2, so Euler has order 2, and the error at T is Mh²/2.",
        "(ii) The midpoint method takes the slope half-way, which is exact, so it has no error. RK4 has four slopes, so it is four times as good.",
        "(iii) The solver compares the answer with the exact solution. If the error is too large it halves the step, so the next is 0.05.",
        "(iv) Gradient descent converges for every learning rate below 1, so h < 1. The slow direction needs 100 steps.",
        "(v) Implicit Euler is faster because it is more accurate. The equation is stiff because its solution grows quickly.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 1,
      failure: "equivocation",
    },
    {
      label: "stiffness put down to accuracy",
      answer: [
        "(i) y_{k+1} = y_k + hf(t_k, y_k). e_{k+1} ≤ (1 + hL)e_k + Mh²/2 by Taylor and the condition on f, and the geometric series with 1 + hL ≤ e^{hL} gives the bound. Order 1.",
        "(ii) The factors come out as 1 + z + z²/2 and 1 + z + z²/2 + z³/6 + z⁴/24 by putting each slope into the next. e^z has the same first terms, so orders 2 and 4. 0, 0.5, 0.375, and exactly 0.368.",
        "(iii) |Heun − Euler| estimates the error, about Ch². If it is too large, repeat with h_new = 0.9h√(tol/err) = 0.018.",
        "(iv) Euler on x′ = −∇L with factors 1 − h and 1 − 100h, so h < 0.02, and 459 steps at 0.01.",
        "(v) 1/(1 + 1) = ½, so 7 steps. Implicit Euler can take the longer step because it is of higher order and so more accurate, at the same cost as a step of Euler. The equation is stiff because it is ill conditioned: small errors in the start grow.",
      ].join("\n"),
      scores: { definitions: 1, justified: 2, strategy: 2, conclusion: 0 },
      failsAt: 5,
      failure: "unjustified-step",
    },
  ],
};

export const mathematics10: CapstoneSpec = {
  id: "mathematics-10",
  kind: "mini",
  module: "mathematics-10",
  title: "Numerics, from one float to a stiff equation",
  closes: [
    "nm.ieee754",
    "nm.special-values",
    "nm.rounding",
    "nm.cancellation",
    "nm.stable-formulas",
    "nm.log-sum-exp",
    "nm.summation",
    "nm.compensated-summation",
    "nm.reproducibility",
    "nm.condition-number",
    "nm.matrix-condition",
    "nm.stability",
    "nm.formats",
    "nm.mixed-precision",
    "nm.loss-scaling",
    "nm.pivoting",
    "nm.cholesky",
    "nm.qr-least-squares",
    "nm.jacobi-gauss-seidel",
    "nm.conjugate-gradient",
    "nm.preconditioning",
    "nm.euler-method",
    "nm.runge-kutta",
    "nm.adaptive-steps",
    "nm.stiffness",
  ],
  minutes: 210,
  dek: "Which numbers a format has and what it does with the others, a sum that two machines cannot agree on, an easy system solved badly and then well, a network trained in sixteen bits, two unknowns reached by conjugate gradients in two steps, and a differential equation that punishes a long step.",
  brief: [
    "This mini-capstone closes the Numerical methods and floating point module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: say exactly what a machine stores, follow its errors through a formula and a long sum, tell a hard question from a bad method, solve systems directly and by getting closer, and step through a differential equation without falling off it.",
    "There are six parts:",
    [
      "1. **What a format can hold, and what it does with the rest.** The numbers of fp16, the bound on one rounding, a counter that stops, and why subnormals are worth having.",
      "2. **Digits lost in a difference, a logarithm and a long sum.** Cancellation and its cure, log-sum-exp, two ways to add a million terms, and Kahan's correction.",
      "3. **Hard questions, bad methods, and three good ones.** Condition numbers, backward stability, pivoting, Cholesky, and least squares by QR.",
      "4. **Training in sixteen bits.** Updates that vanish, master weights, and a loss scale found from both sides.",
      "5. **Solving by getting closer.** When Jacobi converges, conjugate gradients by hand, and what a preconditioner buys.",
      "6. **Following a slope, step by step.** The error of Euler's method, the orders of better ones, a step chosen from its error, and stiffness.",
    ].join("\n"),
    "Set aside about three and a half hours. Your answers save as you write, so you can leave and come back. Write each proof in full sentences, with a reason for every step that is not routine, and show the working of each computation.",
    "**How it is graded.** Each part is graded against the rubric shown with it, each criterion 0, 1 or 2. To pass, every criterion needs at least 1, no step may fail, and the total must reach 75 per cent. Grading takes a few minutes, and you can leave the page meanwhile.",
    "**If it does not pass yet.** You see what fell short, and can submit twice more. After three tries it opens again three days later. The ideas behind a low mark come back in your reviews.",
    "**Help.** The tutor gives hints only, never answers.",
  ].join("\n\n"),
  parts: [STORING, SUMS, SOLVING, TRAINING, ITERATING, STEPPING],
};
