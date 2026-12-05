//! Sous-ensemble curaté des 716 commandes FigCraft exposées à MIRACraft.
//! Toute commande absente de cette table est refusée en `UNSUPPORTED_OPERATION`.

#[derive(Clone, Copy, Debug)]
pub struct Capability {
    pub id: &'static str,
    pub risk: &'static str,
    pub undoable: bool,
}

const fn cap(id: &'static str, risk: &'static str, undoable: bool) -> Capability {
    Capability { id, risk, undoable }
}

pub const CAPABILITIES: [Capability; 24] = [
    // Structure
    cap("node.create", "low", true),
    cap("node.set", "low", true),
    cap("node.get", "low", false),
    cap("node.reorder", "low", true),
    cap("edit.duplicate", "low", true),
    cap("edit.delete", "high", true),
    cap("frame.create", "low", true),
    // Formes
    cap("shape.rectangle", "low", true),
    cap("shape.ellipse", "low", true),
    cap("shape.polygon", "low", true),
    cap("shape.line", "low", true),
    // Texte
    cap("text.create", "low", true),
    // Peinture
    cap("fill.set", "low", true),
    cap("fill.add", "low", true),
    cap("fill.remove", "low", true),
    cap("stroke.set", "low", true),
    cap("effect.set", "low", true),
    // Organisation
    cap("object.group", "low", true),
    cap("object.ungroup", "medium", true),
    cap("bool.union", "medium", true),
    cap("bool.subtract", "medium", true),
    // Média et fichier
    cap("image.place", "medium", true),
    cap("file.rename", "low", true),
    cap("page.add", "low", true),
];

pub fn find(id: &str) -> Option<&'static Capability> {
    CAPABILITIES.iter().find(|capability| capability.id == id)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ids_are_unique_and_well_formed() {
        let mut seen = std::collections::BTreeSet::new();
        for capability in CAPABILITIES {
            assert!(seen.insert(capability.id), "capacité dupliquée : {}", capability.id);
            assert!(capability.id.contains('.'), "id non qualifié : {}", capability.id);
            assert!(matches!(capability.risk, "low" | "medium" | "high"));
        }
    }

    #[test]
    fn read_only_command_is_not_undoable() {
        assert!(!find("node.get").unwrap().undoable);
        assert!(find("node.set").unwrap().undoable);
    }
}
