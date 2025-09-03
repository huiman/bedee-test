const cases = {
    "basic_short_words": ["cat", "dog", "bird", "fish", "ant"],
    "shared_prefix_easy": ["flower", "flow", "flight", "flock"],
    "no_common_prefix": ["apple", "banana", "cherry", "date"],
    "mixed_lengths": ["a", "be", "sea", "deer", "eagle", "falcon", "giraffe"],
    "palindromes": ["level", "radar", "civic", "kayak", "refer"],
    "anagram_family": ["listen", "silent", "enlist", "tinsel"],
    "duplicates_present": ["stone", "stone", "stones", "stony"],
    "with_empty_string_allowed": ["", "alpha", "alpine", "alps"],
    "very_long_real_words": [
        "antidisestablishmentarianism",
        "pneumonoultramicroscopicsilicovolcanoconiosis",
        "characteristically",
        "uncharacteristically",
        "misinterpretation"
    ],
    "animals": ["lion", "tiger", "leopard", "cheetah", "panther", "jaguar"],
    "colors": ["red", "green", "blue", "yellow", "purple", "orange", "indigo"],
    "tools": ["hammer", "screwdriver", "wrench", "pliers", "chisel"],
    "tech_stack": ["react", "angular", "svelte", "vue", "node", "python", "golang"],
    "geography": ["river", "mountain", "valley", "plateau", "desert", "ocean"],
    "time_words": ["second", "minute", "hour", "day", "week", "month", "year"],
    "verbs": ["run", "walk", "jump", "swim", "climb", "crawl"],
    "mixed_case_edge_lowered": ["book", "bookshelf", "bookstore", "bookmark"],
    "single_characters": ["a", "b", "c", "d", "e", "f"],
    "zero_and_one_length": ["", "a"],
    "compound_like": ["notebook", "note", "noteworthy", "noted", "notice"],
    "prefix_collision": ["interact", "internet", "internal", "interval", "into"],
    "suffix_family": ["reading", "writing", "coding", "testing", "logging"],
    "nature": ["forest", "meadow", "prairie", "tundra", "jungle", "savanna"],
    "food": ["bread", "butter", "cheese", "yogurt", "honey"],
    "mythical": ["dragon", "phoenix", "griffin", "unicorn", "mermaid"],
    "measurement": ["meter", "kilometer", "centimeter", "millimeter"],
    "transport": ["car", "bus", "train", "airplane", "bicycle", "scooter"],
    "chemistry_common": ["water", "oxygen", "hydrogen", "nitrogen", "carbon"],
    "programming_terms": ["array", "string", "object", "function", "variable", "pointer"],
    "random_real_words": ["garden", "window", "pillow", "mirror", "blanket", "kitchen"],
    "prefix_auto": ["auto", "autograph", "automatic", "automation", "autonomy", "autopsy"],
    "prefix_trans": ["transfer", "transform", "translate", "transport", "transmit", "transaction"],
    "prefix_sub": ["submarine", "submerge", "subway", "substitute", "subtract", "subsection"],
    "prefix_inter": ["interact", "intercept", "interfere", "interpret", "intervene", "interview"],
    "prefix_re": ["redo", "redefine", "reduce", "reuse", "recycle", "rebuild"],
    "prefix_micro": ["micro", "microscope", "microchip", "microbe", "microphone", "microwave"],
    "prefix_pre": ["predict", "prevent", "preview", "prelude", "prefix", "prepare"],
    "prefix_under": ["understand", "undertake", "underline", "underestimate", "underground"],
    "prefix_super": ["super", "superman", "superior", "supervise", "supernatural"],
    "prefix_over": ["overcome", "overlook", "oversee", "overflow", "overload", "overreact"],
}


const minStringLength = (stringArray: string[]) => {
    return stringArray.reduce((min, str) => Math.min(min, str.length), Infinity);
}

const prefixString = (stringArray: string[]) => {
    const minLen = minStringLength(stringArray);
    let prefix = "";
    for (let i = 0; i < minLen; i++) {
        const currentChar = stringArray[0][i];
        if (stringArray.every(str => str[i] === currentChar)) prefix += currentChar;
    }
    return prefix
}

const checkPrefixOnCases = (cases: { [key: string]: string[] }) => {
    for (const key in cases) {
        if (Object.prototype.hasOwnProperty.call(cases, key)) {
            const prefix = prefixString(cases[key]);
            console.log(`Prefix for ${key}: ${prefix || '\"\"'}`);
        }
    }
}

checkPrefixOnCases(cases)