package az.devtech.website.faq;

import az.devtech.website.common.persistence.TranslationEntity;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import org.hibernate.annotations.Immutable;

@Entity
@Immutable
@Table(name = "faq_item_translation")
@AttributeOverride(name = "id.parentId", column = @Column(name = "faq_item_id", nullable = false))
public class FaqItemTranslation extends TranslationEntity {

    @Column(nullable = false)
    private String question;

    @Column(nullable = false)
    private String answer;

    protected FaqItemTranslation() {
    }

    public String getQuestion() {
        return question;
    }

    public String getAnswer() {
        return answer;
    }
}
