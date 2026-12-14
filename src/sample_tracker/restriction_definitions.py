from sample_tracker.datamodel import (
    Restriction,
    RestrictionDefinition,
    OnboardingQuestionsDefinition,
)
import json
from sample_tracker.utility import (
    read_and_deref_json5,
    read_configs,
)
from pathlib import Path
import os

# config/<restrivtion>/YYYY-mm-dd_v_<descritive-name>.json5

try:
    config_path = Path(__file__).parent.parent.parent / os.environ.get("APP_CONFIG_PATH", "./config/config.yaml")
    # config_path.parent
except Exception as e:
    # ensure module can still load in the event of an issue with loading the config
    config = {"APP_VERSION_INFO": {"TAG": "unknown","HASH": "unkown"}}
    raise Warning("unable to load config!" + str(e))

config_dir_path = config_path.parent

HTA = RestrictionDefinition(
    name = Restriction.HTA, # "HTA",
    description = "Human Tissue Act Relevent Samples",
    # based loosly on Open Survey format - modified to fit this project's needs
    # https://youropinion.is/en/docs/survey-format
    # requirements = read_and_deref_json5('./config/core-facility-study-submission.json5')
    requirements = read_configs(config_dir_path / "HTA")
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


OnboardingQuestions = OnboardingQuestionsDefinition(
    questions = read_configs(config_dir_path / "onboarding")
)
# onboarding_questions = read_and_deref_json5("./config/onboarding-questions.json5")
# onboarding_questions = read_configs(config_dir_path / "onboarding")

