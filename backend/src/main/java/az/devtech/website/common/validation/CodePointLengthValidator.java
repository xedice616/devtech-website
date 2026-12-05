package az.devtech.website.common.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

/** Validates {@link CodePointLength}: {@code min <= codePointCount <= max}. */
public class CodePointLengthValidator implements ConstraintValidator<CodePointLength, CharSequence> {

    private int min;
    private int max;

    @Override
    public void initialize(CodePointLength constraint) {
        this.min = constraint.min();
        this.max = constraint.max();
    }

    @Override
    public boolean isValid(CharSequence value, ConstraintValidatorContext context) {
        if (value == null) {
            return true;
        }
        int length = codePoints(value);
        return length >= min && length <= max;
    }

    /** Number of Unicode code points, matching PostgreSQL {@code char_length()} for UTF-8 text. */
    public static int codePoints(CharSequence value) {
        return Character.codePointCount(value, 0, value.length());
    }
}
