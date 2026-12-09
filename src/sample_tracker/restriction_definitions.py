from sample_tracker.datamodel import (
    Restriction,
    RestrictionDefinition
)
import json
from sample_tracker.utility import (
    read_and_deref_json5,
    read_config,
)

HTA = RestrictionDefinition(
    name = Restriction.HTA, # "HTA",
    description = "Human Tissue Act Relevent Samples",
    # based loosly on Open Survey format - modified to fit this project's needs
    # https://youropinion.is/en/docs/survey-format
    requirements = read_and_deref_json5('./config/core-facility-study-submission.json5')
)


BSL2 = RestrictionDefinition(
    name = Restriction.BSL2,
    description = "Biosafety Level 2 Samples",
    # requirements = read_config('./config/bsl2-requirements.json')
)

Radiation = RestrictionDefinition(
    name = Restriction.Radiation, # "HTA",
    description = "Samples with radiological protection considerations",
    # requirements = read_config('./config/radiation-requirements.json')
)

onboarding_questions = read_and_deref_json5("./config/onboarding-questions.json5")

