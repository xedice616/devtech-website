package az.devtech.website.faq;

import az.devtech.website.common.persistence.BaseContentEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import org.hibernate.annotations.Immutable;

import java.util.HashSet;
import java.util.Set;

@Entity
@Immutable
@Table(name = "faq_item")
public class FaqItem extends BaseContentEntity {

    @OneToMany
    @JoinColumn(name = "faq_item_id", insertable = false, updatable = false)
    private Set<FaqItemTranslation> translations = new HashSet<>();

    protected FaqItem() {
    }

    public Set<FaqItemTranslation> getTranslations() {
        return translations;
    }
}
