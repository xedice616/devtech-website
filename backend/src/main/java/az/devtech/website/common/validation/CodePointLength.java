package az.devtech.website.common.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Length limit counted in Unicode code points — the unit PostgreSQL's {@code char_length()} uses in the CHECK
 * constraints of V1__schema.sql. {@code @Size} counts UTF-16 code units instead, so an emoji (one code point, two
 * code units) made "😀" pass {@code @Size(min = 2)} and then fail {@code char_length(full_name) >= 2} in the database.
 * {@code null} is valid; combine with {@code @NotBlank} where a value is required.
 */
@Documented
@Constraint(validatedBy = CodePointLengthValidator.class)
@Target({ElementType.FIELD, ElementType.PARAMETER, ElementType.RECORD_COMPONENT, ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
public @interface CodePointLength {

    int min() default 0;

    int max() default Integer.MAX_VALUE;

    String message() default "length must be between {min} and {max} characters";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
