
import SectionHeading from "../common/SectionHeading";

function AboutSection() {
  return (
    <section id="about" className="bg-white py-20">
      <div className="max-w-5xl mx-auto px-6">
        <SectionHeading
          eyebrow="ABOUT US"
          title="Supporting Your Healthcare Needs at Home"
          description="Sandhya Health Care Services Private Limited aims to make home healthcare services easier to access for families across India. We are committed to providing compassionate healthcare support and helping families find services suited to their requirements."
        />
      </div>
    </section>
  );
}

export default AboutSection;
