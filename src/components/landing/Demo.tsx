import { DemoPlayer } from "./DemoPlayer";
import { Serif } from "./Serif";

export function Demo() {
  return (
    <section id="demo" className="mx-auto max-w-7xl scroll-mt-4 px-4 pt-6 pb-16 sm:px-6 md:px-11 md:pb-20">
      <h2 data-reveal className="mb-8 text-center text-[30px] leading-[1.08] font-semibold tracking-[-0.02em] md:mb-10 md:text-[38px]">
        See it work, <Serif>start to finish.</Serif>
      </h2>
      <div data-reveal>
        <DemoPlayer />
      </div>
    </section>
  );
}
