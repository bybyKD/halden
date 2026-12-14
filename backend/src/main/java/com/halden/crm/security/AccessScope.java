package com.halden.crm.security;

import com.halden.crm.common.NotFoundException;
import com.halden.crm.user.Role;
import com.halden.crm.user.User;
import org.springframework.stereotype.Component;

/**
 * Ownership visibility rule (Phase 1): ADMIN and MANAGER see every record;
 * a REP only sees records they own (records with no owner are invisible to a REP).
 * Cross-owner access throws the entity's usual not-found error so existence is never leaked.
 */
@Component
public class AccessScope {

    private final CurrentUser currentUser;

    public AccessScope(CurrentUser currentUser) {
        this.currentUser = currentUser;
    }

    public User current() {
        return currentUser.require();
    }

    public boolean privileged() {
        return current().getRole() != Role.REP;
    }

    /** Owner id a REP is restricted to, or {@code null} when unscoped (ADMIN/MANAGER). */
    public Long scopedOwnerId() {
        User user = current();
        return user.getRole() == Role.REP ? user.getId() : null;
    }

    public void assertCanAccess(User owner, String notFoundMessage) {
        if (privileged()) {
            return;
        }
        User user = current();
        if (owner == null || !user.getId().equals(owner.getId())) {
            throw new NotFoundException(notFoundMessage);
        }
    }
}
